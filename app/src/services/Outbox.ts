import { z } from 'zod';

import type { DoseLog, LabResult, Medication } from '@/models';
import { safeJsonParse } from '@/utils/json';
import { logger } from '@/utils/logger';

import type { KeyValueStore } from './local/LocalDeviceStore';
import type { Clock } from './ports';
import type { DoseLogRepository, LabResultRepository, MedicationRepository } from './repositories';

/**
 * Sunucuya gönderilmeyi bekleyen değişiklikler (giden kutusu, `outbox` anahtarı).
 * Telefon çevrimdışıyken de çalışır: her değişiklik önce telefona yazılır, sonra
 * buraya eklenir; `SyncService` internet olunca sırayla gönderir (kararlar.md ADR-022).
 *
 * İlaç için yalnızca kimlik saklanır; gönderirken ilacın telefondaki o anki hâli
 * okunur. Böylece aynı ilacın art arda değişiklikleri tek gönderimde birleşir.
 */
export type OutboxEntry =
  | { kind: 'medication'; id: string }
  | { kind: 'medicationDeleted'; id: string; at: string }
  | { kind: 'dose'; log: DoseLog; amount: number }
  /** "Geri al": sunucudaki kayıt silinir, `amount` stoğa geri eklenir (ADR-030). */
  | { kind: 'doseUndone'; log: DoseLog; amount: number }
  /** Tahlil için de yalnızca kimlik; gönderirken telefondaki son hâli okunur (ADR-041). */
  | { kind: 'labResult'; id: string }
  | { kind: 'labResultDeleted'; id: string; at: string };

export type LabEntry = Extract<OutboxEntry, { kind: 'labResult' | 'labResultDeleted' }>;

export function isLabEntry(entry: OutboxEntry): entry is LabEntry {
  return entry.kind === 'labResult' || entry.kind === 'labResultDeleted';
}

const KEY = 'outbox';

const logSchema = z.object({
  id: z.string(),
  medicationId: z.string(),
  date: z.string(),
  time: z.string(),
  takenAt: z.string(),
  status: z.literal('skipped').optional(),
});

const entrySchema = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('medication'), id: z.string() }),
  z.object({ kind: z.literal('medicationDeleted'), id: z.string(), at: z.string() }),
  z.object({ kind: z.literal('dose'), log: logSchema, amount: z.number() }),
  z.object({ kind: z.literal('doseUndone'), log: logSchema, amount: z.number() }),
  z.object({ kind: z.literal('labResult'), id: z.string() }),
  z.object({ kind: z.literal('labResultDeleted'), id: z.string(), at: z.string() }),
]);

/** Aynı kaydı anlatan iki giriş (ilaç ve tahlil için kimlik, doz için doz kimliği). */
function keyOf(entry: OutboxEntry) {
  switch (entry.kind) {
    case 'dose':
    case 'doseUndone':
      return `dose:${entry.log.id}`;
    case 'labResult':
    case 'labResultDeleted':
      return `lab:${entry.id}`;
    default:
      return `medication:${entry.id}`;
  }
}

/**
 * Yeni giriş kuyruğa eklenince kuyruğun yeni hâli. Genel kural: aynı kaydın eski girişi
 * çıkarılır, yenisi sona eklenir. Doz için iki istisna (ADR-030):
 * - Gönderilmemiş onay geri alınırsa ikisi birbirini siler. Sunucuya hiç gitmemiş dozun
 *   geri alınması, hiç düşmemiş stoğu artırırdı.
 * - Geri almadan sonra yeniden onay gelirse ikisi sırayla kalır: sunucu önce eski kaydı
 *   siler, sonra yenisini yazar.
 */
function withEntry(entries: OutboxEntry[], entry: OutboxEntry): OutboxEntry[] {
  const key = keyOf(entry);
  const previous = entries.find((item) => keyOf(item) === key);
  const others = entries.filter((item) => keyOf(item) !== key);
  if (entry.kind === 'doseUndone' && previous?.kind === 'dose') return others;
  if (entry.kind === 'dose' && previous?.kind === 'doseUndone') return [...entries, entry];
  return [...others, entry];
}

export class Outbox {
  private readonly store: KeyValueStore;
  /** Yazmalar sıraya girer; aynı anda iki değişiklik birbirini ezmez. */
  private queue: Promise<unknown> = Promise.resolve();
  /** Kuyruğa giriş yazılınca haber alanlar (eşitleme hemen tetiklenir). */
  private readonly listeners = new Set<() => void>();
  /** Kuyruk her değiştiğinde (ekleme ve çıkarma) haber alanlar. */
  private readonly changeListeners = new Set<() => void>();

  constructor(store: KeyValueStore) {
    this.store = store;
  }

  async entries(): Promise<OutboxEntry[]> {
    await this.queue;
    return this.read();
  }

  /** Aynı kaydın eski girişi çıkarılıp yenisi sona eklenir (silme, değişikliğin yerini alır). */
  async enqueue(entry: OutboxEntry) {
    await this.change((entries) => withEntry(entries, entry));
    for (const listener of this.listeners) listener();
  }

  /** Giriş yazıldıktan sonra çağrılır; dönen fonksiyon dinlemeyi bırakır. */
  onEnqueue(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Gönderilen giriş çıkarılır. Bu arada aynı kayda yeni değişiklik geldiyse o kalır. */
  remove(sent: OutboxEntry) {
    return this.change((entries) =>
      entries.filter((item) => JSON.stringify(item) !== JSON.stringify(sent)),
    );
  }

  /** Kuyruk değişince (giriş eklendi ya da gönderildi) çağrılır; dönen fonksiyon bırakır. */
  onChange(listener: () => void) {
    this.changeListeners.add(listener);
    return () => {
      this.changeListeners.delete(listener);
    };
  }

  async hasPendingMedication(id: string) {
    return (await this.entries()).some((entry) => keyOf(entry) === `medication:${id}`);
  }

  /** Kuyrukta bekleyen tahlillerin kimlikleri (silmeler dahil). */
  async pendingLabIds(): Promise<Set<string>> {
    const ids = (await this.entries()).flatMap((entry) => (isLabEntry(entry) ? [entry.id] : []));
    return new Set(ids);
  }

  private change(next: (entries: OutboxEntry[]) => OutboxEntry[]): Promise<void> {
    const run = this.queue.then(async () => {
      await this.store.setItem(KEY, JSON.stringify(next(await this.read())));
      for (const listener of this.changeListeners) listener();
    });
    this.queue = run.catch(() => undefined);
    return run;
  }

  private async read(): Promise<OutboxEntry[]> {
    const parsed = safeJsonParse((await this.store.getItem(KEY)) ?? '[]');
    const result = z.array(entrySchema).safeParse(parsed.ok ? parsed.value : null);
    if (result.success) return result.data;
    logger.warn(
      'Giden kutusu okunamadı; boş sayıldı (veri telefonda duruyor, ilk eşitlemede yeniden gönderilir).',
    );
    return [];
  }
}

/** Eşitleme açık mı (rıza verilmiş ve oturum var mı)? Kapalıyken kuyruk büyümez. */
type SyncEnabled = () => boolean;

/** Önce telefona yazar, sonra kuyruğa ekler (Decorator). Telefona yazılamazsa kuyruğa girmez. */
export class OfflineFirstMedicationRepository implements MedicationRepository {
  private readonly local: MedicationRepository;
  private readonly outbox: Outbox;
  private readonly enabled: SyncEnabled;
  private readonly now: Clock;

  constructor(local: MedicationRepository, outbox: Outbox, enabled: SyncEnabled, now: Clock) {
    this.local = local;
    this.outbox = outbox;
    this.enabled = enabled;
    this.now = now;
  }

  load() {
    return this.local.load();
  }

  loadArchived() {
    return this.local.loadArchived();
  }

  async add(medication: Medication) {
    await this.local.add(medication);
    if (this.enabled()) await this.outbox.enqueue({ kind: 'medication', id: medication.id });
  }

  async update(medication: Medication) {
    await this.local.update(medication);
    if (this.enabled()) await this.outbox.enqueue({ kind: 'medication', id: medication.id });
  }

  async remove(id: string) {
    await this.local.remove(id);
    if (this.enabled()) {
      await this.outbox.enqueue({ kind: 'medicationDeleted', id, at: this.now().toISOString() });
    }
  }
}

/**
 * Doz onayını telefona yazar ve düşen miktarla kuyruğa ekler. Sunucuda stoğu
 * `record_dose` kendisi düşürür; ilacın kendisi gönderilmez, böylece ailenin aynı
 * andaki düzenlemesiyle çakışmaz.
 */
export class OfflineFirstDoseLogRepository implements DoseLogRepository {
  private readonly local: DoseLogRepository;
  private readonly medications: MedicationRepository;
  private readonly outbox: Outbox;
  private readonly enabled: SyncEnabled;

  constructor(
    local: DoseLogRepository,
    medications: MedicationRepository,
    outbox: Outbox,
    enabled: SyncEnabled,
  ) {
    this.local = local;
    this.medications = medications;
    this.outbox = outbox;
    this.enabled = enabled;
  }

  load() {
    return this.local.load();
  }

  async recordDose(log: DoseLog, medication: Medication) {
    const before = (await this.medications.load()).items.find((item) => item.id === medication.id);
    await this.local.recordDose(log, medication);
    if (!this.enabled()) return;
    const amount = Math.max((before?.stock ?? medication.stock) - medication.stock, 0);
    await this.outbox.enqueue({ kind: 'dose', log, amount });
  }

  /** Geri alma telefona yazılır; kuyruğa geri eklenen miktarla girer. */
  async removeDose(log: DoseLog, medication: Medication) {
    const before = (await this.medications.load()).items.find((item) => item.id === medication.id);
    await this.local.removeDose(log, medication);
    if (!this.enabled()) return;
    const amount = Math.max(medication.stock - (before?.stock ?? medication.stock), 0);
    await this.outbox.enqueue({ kind: 'doseUndone', log, amount });
  }
}

/** Tahlili telefona yazar, sonra kuyruğa ekler (Decorator; ADR-041). */
export class OfflineFirstLabResultRepository implements LabResultRepository {
  private readonly local: LabResultRepository;
  private readonly outbox: Outbox;
  private readonly enabled: SyncEnabled;
  private readonly now: Clock;

  constructor(local: LabResultRepository, outbox: Outbox, enabled: SyncEnabled, now: Clock) {
    this.local = local;
    this.outbox = outbox;
    this.enabled = enabled;
    this.now = now;
  }

  load() {
    return this.local.load();
  }

  async save(lab: LabResult) {
    await this.local.save(lab);
    if (this.enabled()) await this.outbox.enqueue({ kind: 'labResult', id: lab.id });
  }

  async remove(id: string) {
    await this.local.remove(id);
    if (this.enabled()) {
      await this.outbox.enqueue({ kind: 'labResultDeleted', id, at: this.now().toISOString() });
    }
  }
}
