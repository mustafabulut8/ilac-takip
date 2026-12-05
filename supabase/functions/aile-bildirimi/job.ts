// Sunucu görevinin işi (tur3-plan D1, ADR-033): hastaları, ilaçları ve doz kayıtlarını okur,
// uygulamanın kurallarıyla (DoseAlertDetector) olayları bulur, `family_alerts`'e yazar.
// Kural burada yoktur; `_shared/kurallar` uygulamadan otomatik kopyadır (npm run paylas).
import {
  DoseAlertDetector,
  parseDoseLogRow,
  parseMedicationRow,
  type DoseAlert,
} from '../_shared/kurallar/domain/server-rules.ts';
import type { DoseLog, Medication } from '../_shared/kurallar/models/index.ts';

type Result<T> = { data: T | null; error: { message: string } | null };

/** Görevin veritabanından beklediği işlemler; gerçeği supabase-js, testte sahtesi. */
export interface AlertJobDb {
  patients(): PromiseLike<Result<{ patient_id: string; time_zone: string; since: string }[]>>;
  medications(patientId: string): PromiseLike<Result<unknown[]>>;
  doseLogs(patientId: string, from: string, to: string): PromiseLike<Result<unknown[]>>;
  /** Yalnızca yeni eklenen satırları döner (aynı doz ve olay zaten varsa eklenmez). */
  insertAlerts(rows: AlertRow[]): PromiseLike<Result<{ id: string }[]>>;
}

export type AlertRow = {
  patient_id: string;
  dose_id: string;
  medication_id: string;
  medication_name: string;
  kind: DoseAlert['kind'];
  scheduled_at: string;
  taken_at: string | null;
};

export type JobSummary = { patients: number; inserted: number; failed: number };

const DAY_MS = 24 * 60 * 60 * 1000;
const detector = new DoseAlertDetector();

function isoDate(instant: number) {
  return new Date(instant).toISOString().slice(0, 10);
}

function compact<T>(items: (T | null)[]): T[] {
  return items.filter((item): item is T => item !== null);
}

function toRow(patientId: string, alert: DoseAlert): AlertRow {
  return {
    patient_id: patientId,
    dose_id: alert.doseId,
    medication_id: alert.medicationId,
    medication_name: alert.medicationName,
    kind: alert.kind,
    scheduled_at: alert.scheduledAt.toISOString(),
    taken_at: alert.takenAt ?? null,
  };
}

async function alertsOf(
  db: AlertJobDb,
  patient: { patient_id: string; time_zone: string; since: string },
  now: Date,
): Promise<AlertRow[]> {
  // Saat diliminden bağımsız güvenli aralık: dün, bugün ve yarın (UTC tarihleri ± 1 gün).
  const [medications, logs] = await Promise.all([
    db.medications(patient.patient_id),
    db.doseLogs(
      patient.patient_id,
      isoDate(now.getTime() - 2 * DAY_MS),
      isoDate(now.getTime() + DAY_MS),
    ),
  ]);
  if (medications.error) throw new Error(medications.error.message);
  if (logs.error) throw new Error(logs.error.message);
  const alerts = detector.detect({
    medications: compact<Medication>((medications.data ?? []).map(parseMedicationRow)),
    doseLogs: compact<DoseLog>((logs.data ?? []).map(parseDoseLogRow)),
    timeZone: patient.time_zone,
    now,
    since: new Date(patient.since),
  });
  return alerts.map((alert) => toRow(patient.patient_id, alert));
}

/** Bir hastanın hatası diğerlerini durdurmaz; sayılır ve kayda yazılır. */
export async function runFamilyAlertJob(db: AlertJobDb, now: Date): Promise<JobSummary> {
  const patients = await db.patients();
  if (patients.error) throw new Error(patients.error.message);
  const summary: JobSummary = { patients: 0, inserted: 0, failed: 0 };
  for (const patient of patients.data ?? []) {
    summary.patients += 1;
    try {
      const rows = await alertsOf(db, patient, now);
      if (rows.length === 0) continue;
      const inserted = await db.insertAlerts(rows);
      if (inserted.error) throw new Error(inserted.error.message);
      summary.inserted += inserted.data?.length ?? 0;
    } catch (error) {
      summary.failed += 1;
      console.error(`aile-bildirimi: hasta atlandı (${patient.patient_id})`, error);
    }
  }
  return summary;
}
