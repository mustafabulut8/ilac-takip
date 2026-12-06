// Sunucu görevinin işi (tur3-plan D1, E; ADR-033, ADR-034): hastaları, ilaçları ve doz
// kayıtlarını okur, uygulamanın kurallarıyla (DoseAlertDetector) olayları bulur,
// `family_alerts`'e yazar ve aile üyelerine kanallar üzerinden dağıtır. Dağıtım kaldığı
// yerden sürer: son 6 saatin uyarılarından bir aile üyesi × kanal için teslimatı olmayanlar
// (görev yazıp dağıtmadan çöktüyse) ve başarısız e-postalar (en fazla 3 deneme) her
// çalışmada tamamlanır. `alert_deliveries`'teki unique kısıt tekrarı engeller.
// Kural ve metin burada yoktur; `_shared/kurallar` uygulamadan otomatik kopyadır.
import {
  DoseAlertDetector,
  parseDoseLogRow,
  parseMedicationRow,
  type AlertDispatcher,
  type DoseAlert,
  type Delivery,
  type Recipient,
} from '../_shared/kurallar/domain/server-rules.ts';
import type { DoseLog, Medication } from '../_shared/kurallar/models/index.ts';

type Result<T> = { data: T | null; error: { message: string } | null };

export type PatientRow = {
  patient_id: string;
  name: string;
  time_zone: string;
  since: string;
  last_synced_at: string | null;
};

export type RecipientRow = {
  caregiver_id: string;
  email: string | null;
  email_alerts: boolean;
  linked_at: string;
  emails_today: number;
};

export type AlertRow = {
  patient_id: string;
  dose_id: string;
  medication_id: string;
  medication_name: string;
  kind: DoseAlert['kind'];
  scheduled_at: string;
  taken_at: string | null;
};

export type InsertedAlert = AlertRow & { id: string };

export type DeliveryRow = {
  alert_id: string;
  caregiver_id: string;
  channel: Delivery['channel'];
  error: string | null;
  /** Kaçıncı deneme (1–3); başarısız e-posta sonraki çalışmada yeniden denenir. */
  attempts: number;
};

/** Görevin veritabanından beklediği işlemler; gerçeği supabase-js, testte sahtesi. */
export interface AlertJobDb {
  patients(): PromiseLike<Result<PatientRow[]>>;
  medications(patientId: string): PromiseLike<Result<unknown[]>>;
  doseLogs(patientId: string, from: string, to: string): PromiseLike<Result<unknown[]>>;
  /** Yalnızca yeni eklenen satırları döner (aynı doz ve olay zaten varsa eklenmez). */
  insertAlerts(rows: AlertRow[]): PromiseLike<Result<InsertedAlert[]>>;
  /** Hastanın `since`'ten sonra yazılmış uyarıları (dağıtımı yarım kalmış olabilir). */
  recentAlerts(patientId: string, since: string): PromiseLike<Result<InsertedAlert[]>>;
  deliveriesOf(alertIds: string[]): PromiseLike<Result<DeliveryRow[]>>;
  recipients(patientId: string): PromiseLike<Result<RecipientRow[]>>;
  /** Teslimatları yazar; aynı uyarı × aile üyesi × kanal varsa günceller (yeniden deneme). */
  saveDeliveries(rows: DeliveryRow[]): PromiseLike<Result<unknown>>;
}

export type JobSummary = {
  patients: number;
  inserted: number;
  deliveries: number;
  emailErrors: number;
  failed: number;
};

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
/** Dağıtımı yarım kalan uyarılara bu kadar geriye bakılır. */
const RETRY_WINDOW_MS = 6 * HOUR_MS;
/** Başarısız e-posta en fazla bu kadar denenir. */
const MAX_EMAIL_ATTEMPTS = 3;
const detector = new DoseAlertDetector();

function isoDate(instant: number) {
  return new Date(instant).toISOString().slice(0, 10);
}

function compact<T>(items: (T | null)[]): T[] {
  return items.filter((item): item is T => item !== null);
}

function unwrap<T>(result: Result<T>): T | null {
  if (result.error) throw new Error(result.error.message);
  return result.data;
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

async function alertsOf(db: AlertJobDb, patient: PatientRow, now: Date): Promise<AlertRow[]> {
  // Saat diliminden bağımsız güvenli aralık: dün, bugün ve yarın (UTC tarihleri ± 1 gün).
  const [medications, logs] = await Promise.all([
    db.medications(patient.patient_id),
    db.doseLogs(
      patient.patient_id,
      isoDate(now.getTime() - 2 * DAY_MS),
      isoDate(now.getTime() + DAY_MS),
    ),
  ]);
  const alerts = detector.detect({
    medications: compact<Medication>((unwrap(medications) ?? []).map(parseMedicationRow)),
    doseLogs: compact<DoseLog>((unwrap(logs) ?? []).map(parseDoseLogRow)),
    timeZone: patient.time_zone,
    now,
    since: new Date(patient.since),
  });
  return alerts.map((alert) => toRow(patient.patient_id, alert));
}

function toRecipient(row: RecipientRow): Recipient {
  return {
    caregiverId: row.caregiver_id,
    email: row.email,
    emailAlerts: row.email_alerts,
    emailsSentToday: row.emails_today,
  };
}

const keyOf = (alertId: string, caregiverId: string, channel: string) =>
  `${alertId}:${caregiverId}:${channel}`;

/**
 * Bu aile üyesine bu uyarı için hangi kanallar gönderilecek: hiç teslimatı olmayan kanal,
 * ve başarısız olmuş, 3 denemeyi doldurmamış e-posta. Panel bir kez yazılır.
 */
function channelsToSend(existing: Map<string, DeliveryRow>, alertId: string, caregiverId: string) {
  const channels = new Set<Delivery['channel']>();
  if (!existing.has(keyOf(alertId, caregiverId, 'panel'))) channels.add('panel');
  const email = existing.get(keyOf(alertId, caregiverId, 'email'));
  if (!email || (email.error !== null && email.attempts < MAX_EMAIL_ATTEMPTS)) {
    channels.add('email');
  }
  return channels;
}

/** Uyarıları aile üyelerine dağıtır; bağlantıdan önceki doz o kişiye gitmez. */
async function deliver(
  db: AlertJobDb,
  dispatcher: AlertDispatcher,
  patient: PatientRow,
  alerts: InsertedAlert[],
  now: Date,
): Promise<DeliveryRow[]> {
  const previous = unwrap(await db.deliveriesOf(alerts.map((alert) => alert.id))) ?? [];
  const existing = new Map(
    previous.map((row) => [keyOf(row.alert_id, row.caregiver_id, row.channel), row]),
  );
  const rows = unwrap(await db.recipients(patient.patient_id)) ?? [];
  const deliveries: DeliveryRow[] = [];
  for (const row of rows) {
    const recipient = toRecipient(row);
    for (const alert of alerts) {
      if (Date.parse(alert.scheduled_at) < Date.parse(row.linked_at)) continue;
      const channels = channelsToSend(existing, alert.id, row.caregiver_id);
      if (channels.size === 0) continue;
      const sent = await dispatcher.dispatch(
        {
          id: alert.id,
          kind: alert.kind,
          medicationName: alert.medication_name,
          scheduledAt: alert.scheduled_at,
          takenAt: alert.taken_at,
          patientName: patient.name,
          timeZone: patient.time_zone,
          lastSyncedAt: patient.last_synced_at,
        },
        recipient,
        now,
        channels,
      );
      deliveries.push(
        ...sent.map((item) => ({
          alert_id: item.alertId,
          caregiver_id: item.caregiverId,
          channel: item.channel,
          error: item.error,
          attempts:
            (existing.get(keyOf(item.alertId, item.caregiverId, item.channel))?.attempts ?? 0) + 1,
        })),
      );
    }
  }
  return deliveries;
}

/** Bir hastanın hatası diğerlerini durdurmaz; sayılır ve kayda yazılır. */
export async function runFamilyAlertJob(
  db: AlertJobDb,
  dispatcher: AlertDispatcher,
  now: Date,
): Promise<JobSummary> {
  const patients = unwrap(await db.patients()) ?? [];
  const summary: JobSummary = {
    patients: 0,
    inserted: 0,
    deliveries: 0,
    emailErrors: 0,
    failed: 0,
  };
  for (const patient of patients) {
    summary.patients += 1;
    try {
      const rows = await alertsOf(db, patient, now);
      if (rows.length > 0) summary.inserted += (unwrap(await db.insertAlerts(rows)) ?? []).length;
      // Yeni yazılanlar ve dağıtımı yarım kalanlar birlikte.
      const since = new Date(now.getTime() - RETRY_WINDOW_MS).toISOString();
      const alerts = unwrap(await db.recentAlerts(patient.patient_id, since)) ?? [];
      if (alerts.length === 0) continue;
      const deliveries = await deliver(db, dispatcher, patient, alerts, now);
      if (deliveries.length > 0) unwrap(await db.saveDeliveries(deliveries));
      summary.deliveries += deliveries.length;
      summary.emailErrors += deliveries.filter((item) => item.error !== null).length;
    } catch (error) {
      summary.failed += 1;
      console.error(`aile-bildirimi: hasta atlandı (${patient.patient_id})`, error);
    }
  }
  return summary;
}
