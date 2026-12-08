import type { Dose, DoseLog, Medication, ReminderAlert } from '@/models';
import { addDays, formatDate } from '@/utils/date';
import { isRecord } from '@/utils/json';
import { parseMedicationRow } from '@/validation/medication-rows';

import type { DoseCalculator } from './DoseCalculator';
import { MedicationService } from './MedicationService';
import type { PhotoSync } from './PhotoSync';
import type { Clock, PhotoStore, ReminderScheduler } from './ports';
import { readDoseLogs, RemoteDoseLogRepository } from './RemoteDoseLogRepository';
import { RemoteMedicationRepository } from './RemoteMedicationRepository';
import type { DeviceStatusReader, DoseLogRowsApi, MedicationRowsApi } from './remote-ports';

/**
 * Aile telefonunda yakının ilaçları için hatırlatıcı: hiçbir şey kurmaz. Hatırlatmalar
 * yalnızca ilacı kullanan kişinin telefonunda, eşitlemeden sonra kurulur.
 */
export const NO_REMINDERS: ReminderScheduler = {
  sync: async () => undefined,
  cancelMedication: async () => undefined,
};

type FamilyDependencies = {
  rows: MedicationRowsApi;
  doseRows: DoseLogRowsApi;
  photos: PhotoStore;
  /** Fotoğrafı ilaç satırından önce sunucuya yükler. */
  photoSync?: Pick<PhotoSync, 'ensureUploaded' | 'cleanUp'>;
  /** Sunucudaki değişiklikleri haber veren kanal (gerçeği: Supabase Realtime). */
  realtime?: { subscribe(ownerId: string, onChange: () => void): () => void };
  now: Clock;
};

/**
 * Aile üyesinin yakını (`patientId`) için servisler. Mevcut `MedicationService` aynen
 * kullanılır; yalnızca bağımlılıkları farklıdır: depo sunucudadır, hatırlatıcı boştur.
 * Böylece sihirbaz ve ilaç listesi yakın için de değişmeden çalışır.
 */
export function createFamilyServices(deps: FamilyDependencies, patientId: string) {
  const repositories = {
    medications: new RemoteMedicationRepository(deps.rows, patientId, deps.now, deps.photoSync),
    doseLogs: new RemoteDoseLogRepository(deps.doseRows, patientId, deps.now),
  };
  const medications = new MedicationService(repositories, deps.photos, NO_REMINDERS, deps.now);
  return {
    medications,
    /** Uyum raporu (ADR-035): silinmiş ilaçlar ve dönemin başından bu yana kayıtlar. */
    async reportData(fromDate: string) {
      const [active, archived, doseLogs] = await Promise.all([
        repositories.medications.load(),
        repositories.medications.loadArchived(),
        repositories.doseLogs.loadSince(fromDate),
      ]);
      return { medications: active.items, archived, doseLogs: doseLogs.items };
    },
    /** Dozu yalnızca yakının kendisi onaylar, atlar veya geri alır. */
    doses: {
      confirmDose: async () => null,
      skipDose: async () => null,
      undoDose: async () => null,
    },
    /**
     * Yakın veya başka bir aile üyesi ilacı değiştirince liste yenilenir. Bayat yazmada
     * (StaleWriteError) sunucudaki güncel hâl de bu yolla ekrana gelir.
     */
    changes: {
      subscribe(listener: (list: Medication[]) => void) {
        return (
          deps.realtime?.subscribe(patientId, () => {
            medications
              .load()
              .then((data) => listener(data.medications))
              .catch(() => undefined);
          }) ?? (() => undefined)
        );
      },
    },
  };
}

/**
 * Sunucudan son okunan ham veri. Durumlar (alındı, kaçırıldı, bekliyor) bundan saate göre
 * hesaplanır; internet kopsa da saat ilerleyince yeniden hesaplanabilir.
 */
export type FamilySnapshot = {
  medications: Medication[];
  doseLogs: DoseLog[];
  undeliveredIds: string[];
  remindersUntil: string | null;
  /** Yakının genel uyarı ayarı (ADR-045); bilinmiyorsa `null`. */
  reminderAlert: ReminderAlert | null;
  /** Verinin sunucudan okunduğu an (ISO); panelde "Son güncelleme". */
  fetchedAt: string;
};

export type FamilySummary = {
  medications: Medication[];
  /** Bugünün dozları; durumlar `DoseCalculator`'ın kurallarıyla hesaplanır. */
  doses: Dose[];
  progress: { taken: number; total: number };
  missed: Dose[];
  /** Aile ekledi veya düzenledi, yakının telefonu henüz almadı (`delivered_at` boş). */
  undeliveredIds: string[];
  /** Yakının telefonundaki hatırlatmalar ne zamana kadar kurulu; boş: bitmiyor. */
  remindersUntil: string | null;
  /** Yakının genel uyarı ayarı (ADR-045); bilinmiyorsa `null`. */
  reminderAlert: ReminderAlert | null;
  /** Verinin sunucudan okunduğu an (ISO). */
  fetchedAt: string;
};

/**
 * Aile Paneli'ndeki kişi kartının verisi. Okuma (`snapshotOf`, internet gerekir) ile durum
 * hesabı (`summarize`, saf) ayrıdır: panel açık kalırken saat ilerleyince durumlar son
 * okunan veriden yeniden hesaplanır; "kaçırıldı" için internete gerek yoktur.
 */
export class FamilyDashboardService {
  private readonly rows: MedicationRowsApi;
  private readonly doseRows: DoseLogRowsApi;
  private readonly calculator: DoseCalculator;
  private readonly now: Clock;
  private readonly status: DeviceStatusReader;

  constructor(
    rows: MedicationRowsApi,
    doseRows: DoseLogRowsApi,
    calculator: DoseCalculator,
    now: Clock,
    status: DeviceStatusReader,
  ) {
    this.rows = rows;
    this.doseRows = doseRows;
    this.calculator = calculator;
    this.now = now;
    this.status = status;
  }

  async summaryOf(patientId: string): Promise<FamilySummary> {
    return this.summarize(await this.snapshotOf(patientId), this.now());
  }

  async snapshotOf(patientId: string): Promise<FamilySnapshot> {
    const now = this.now();
    const [rows, doseRows, remindersUntil] = await Promise.all([
      this.rows.list(patientId),
      this.doseRows.list(patientId, formatDate(addDays(now, -1))),
      // Telefon durumu okunamazsa panel yine açılır; yalnızca uyarı gösterilmez.
      this.status.remindersUntil(patientId).catch(() => null),
    ]);
    return {
      medications: rows.map(parseMedicationRow).filter((item): item is Medication => !!item),
      doseLogs: readDoseLogs(doseRows).items,
      undeliveredIds: rows
        .filter((row) => isRecord(row) && row.delivered_at === null)
        .map((row) => String((row as { id: unknown }).id)),
      remindersUntil,
      // Sunucuya `device_status.reminder_mode` eklenince okunacak (ADR-045, migration bekliyor).
      reminderAlert: null,
      fetchedAt: now.toISOString(),
    };
  }

  /** Son okunan veriden verilen saate göre bugünün dozları ve durumları. */
  summarize(snapshot: FamilySnapshot, now: Date): FamilySummary {
    const { medications, doseLogs, undeliveredIds, remindersUntil, reminderAlert, fetchedAt } =
      snapshot;
    const doses = this.calculator.getTodayDoses(medications, doseLogs, now);
    const { taken, total } = this.calculator.progressOf(doses);
    return {
      medications,
      doses,
      progress: { taken, total },
      missed: doses.filter((dose) => dose.status === 'kacirildi'),
      undeliveredIds,
      remindersUntil,
      reminderAlert,
      fetchedAt,
    };
  }
}
