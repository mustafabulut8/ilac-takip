import { z } from 'zod';

import { StaleWriteError } from '@/errors';
import type { Medication } from '@/models';
import { isRecord, safeJsonParse } from '@/utils/json';
import { logger } from '@/utils/logger';
import { parseMedicationRow } from '@/validation/medication-rows';

import type { LabSync } from './LabSync';
import type { KeyValueStore } from './local/LocalDeviceStore';
import { isLabEntry, type LabEntry, type Outbox, type OutboxEntry } from './Outbox';
import type { ReminderScheduler } from './ports';
import type { DeliveredItem, SyncApi } from './remote-ports';
import type { DoseLogRepository, MedicationRepository } from './repositories';

/** Sunucudaki ilaçlar; silme anı verilebilir (kuyruktaki silme, yapıldığı anla gider). */
type RemoteMedications = MedicationRepository & { remove(id: string, at?: string): Promise<void> };

export type SyncDependencies = {
  /** Telefondaki depo, kuyruksuz: sunucudan gelen değişiklik yeniden kuyruğa girmesin. */
  local: MedicationRepository;
  localDoseLogs: DoseLogRepository;
  remoteFor: (ownerId: string) => RemoteMedications;
  api: SyncApi;
  outbox: Outbox;
  store: KeyValueStore;
  reminders: ReminderScheduler;
  /** Tahlillerin eşitlemesi (ADR-041); verilmezse tahlil girişleri kuyrukta bekler. */
  labs?: Pick<LabSync, 'send' | 'pull' | 'sweepIfDue' | 'enqueueAll'>;
};

type Listener = (medications: Medication[]) => void;

const STATE_KEY = 'syncState';

/**
 * Fotoğraf dosyası her telefonun kendisinindir; sunucu satırında yalnızca yolu vardır.
 * Yerel dosya, sunucudaki fotoğrafla aynıysa (ya da onu bu telefon yüklediyse) korunur.
 * Fotoğraf başka yerde değiştiyse bırakılır; yenisi imzalı adresle gösterilir.
 */
function localPhotoFor(local: Medication | null, current: Medication) {
  if (!local?.photoFile) return '';
  const sameOrOwnUpload = !local.photoPath || local.photoPath === current.photoPath;
  return sameOrOwnUpload ? local.photoFile : '';
}
/** Sütunu olmayan satır (migration öncesi şema) telefondaki ilaç ayarını ezmez (ADR-045). */
function withLocalReminder(
  row: Record<string, unknown>,
  incoming: Medication,
  local: Medication | null,
): Medication {
  return local && !('reminder' in row) ? { ...incoming, reminder: local.reminder } : incoming;
}

const stateSchema = z.object({ ownerId: z.string(), cursor: z.string().nullable() });

/**
 * Telefon ile sunucu arasındaki eşitleme (kararlar.md ADR-022).
 *
 * 1. Gönderme: kuyruktaki değişiklikler sırayla gider. Sunucu eski sürümü atlarsa
 *    (`StaleWriteError`) telefon ilacın sunucudaki güncel hâline geçer.
 * 2. Alma: imleçten sonra değişen ilaçlar gelir. Telefondaki sürüm daha yeni değilse
 *    uygulanır; silinenler kaldırılır. Ardından alınanlar "telefona ulaştı" diye işaretlenir.
 *
 * Telefondaki bir ilaç değiştiyse veya silindiyse önce onun hatırlatmaları kaldırılır,
 * sonra bütün liste yeniden kurulur (ailenin düzenlemesi de böyle telefona ulaşır).
 * Değişen liste dinleyicilere (ekran durumu) bildirilir.
 */
export class SyncService {
  /**
   * Kuyruğa giriş olunca bu kadar beklenir; art arda değişiklikler (onay + stok, sihirbazın
   * kaydı) tek eşitlemede gider.
   */
  static readonly COALESCE_MS = 500;
  /** Çıkışta ve durdurmada eşitleme en fazla bu kadar beklenir; sunucu yanıt vermese de çıkış takılmaz. */
  static readonly FLUSH_TIMEOUT_MS = 5000;

  private readonly deps: SyncDependencies;
  private ownerId: string | null = null;
  private enabled = false;
  private running: Promise<void> | null = null;
  private pending: ReturnType<typeof setTimeout> | null = null;
  private readonly listeners = new Set<Listener>();

  constructor(deps: SyncDependencies) {
    this.deps = deps;
    // Doz onayı, atlama, geri alma ve ilaç değişikliği beklemeden sunucuya gitsin.
    deps.outbox.onEnqueue(() => this.requestRun());
  }

  setOwner(ownerId: string | null) {
    this.ownerId = ownerId;
  }

  /** Eşitlenen hesabın kimliği (oturum yoksa `null`). */
  currentOwner() {
    return this.ownerId;
  }

  isEnabled() {
    return this.enabled && this.ownerId !== null;
  }

  start() {
    this.enabled = true;
  }

  /**
   * Eşitlemeyi kapatır. Süren eşitleme sıradaki girişe geçmez; o anki gönderim en fazla
   * `FLUSH_TIMEOUT_MS` beklenir. Gönderilemeyen giriş kuyrukta kalır.
   */
  async stop() {
    this.enabled = false;
    this.cancelPending();
    await this.withinTimeout(this.running);
  }

  /**
   * Çıkıştan önce kuyruğu göndermeyi dener (en fazla `FLUSH_TIMEOUT_MS`) ve kuyrukta kalan
   * giriş sayısını döner. Kalanlar silinmez; aynı kişi yeniden girince gönderilir.
   */
  async flush(): Promise<number> {
    this.cancelPending();
    if (this.isEnabled()) await this.withinTimeout(this.run());
    return (await this.deps.outbox.entries()).length;
  }

  /**
   * Kısa birleştirme süresinden sonra eşitler. Süre içinde gelen her değişiklik süreyi
   * yeniden başlatır. Eşitleme sürüyorsa yeni giriş onun listesinde olmayabilir; bu yüzden
   * o bitince bir kez daha çalışılır.
   */
  requestRun() {
    if (!this.isEnabled()) return;
    this.cancelPending();
    this.pending = setTimeout(() => {
      this.pending = null;
      void this.runAfterCurrent();
    }, SyncService.COALESCE_MS);
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Çalışan eşitleme varsa ona katılır. Hata fırlatmaz; kuyruk bir sonrakinde yeniden denenir. */
  run(): Promise<void> {
    if (!this.isEnabled()) return Promise.resolve();
    // Yeni başlayan eşitleme o ana kadar kuyruğa girenleri de gönderir.
    if (!this.running) this.cancelPending();
    this.running ??= this.runOnce().finally(() => {
      this.running = null;
    });
    return this.running;
  }

  /**
   * Rıza verildikten sonraki ilk yükleme: telefondaki bütün ilaçlar, doz onayları ve
   * tahliller kuyruğa girer; telefonda kopyası olan dosyalar yeniden yüklenir. Dozlar sıfır
   * miktarla gider; ilacın stoğu zaten düşmüş hâliyle gönderilir.
   */
  async uploadAll() {
    const [medications, doseLogs] = await Promise.all([
      this.deps.local.load(),
      this.deps.localDoseLogs.load(),
    ]);
    for (const medication of medications.items) {
      // Rıza önce geri alındıysa sunucudaki fotoğraf silinmiştir; eski yol boşaltılır ki
      // telefondaki fotoğraf yeniden yüklensin.
      if (medication.photoFile && medication.photoPath) {
        await this.deps.local.update({ ...medication, photoPath: '' });
      }
      await this.deps.outbox.enqueue({ kind: 'medication', id: medication.id });
    }
    for (const log of doseLogs.items) {
      await this.deps.outbox.enqueue({ kind: 'dose', log, amount: 0 });
    }
    await this.deps.labs?.enqueueAll();
    await this.run();
  }

  private async runAfterCurrent() {
    await this.running;
    await this.run();
  }

  private async withinTimeout(work: Promise<void> | null) {
    if (!work) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, SyncService.FLUSH_TIMEOUT_MS);
    });
    await Promise.race([work, timeout]);
    clearTimeout(timer);
  }

  private cancelPending() {
    if (this.pending) clearTimeout(this.pending);
    this.pending = null;
  }

  private async runOnce() {
    const ownerId = this.ownerId;
    if (!ownerId) return;
    try {
      const pushed = await this.push(ownerId);
      const pulled = this.enabled ? await this.pull(ownerId) : [];
      const changed = [...pushed, ...pulled];
      if (changed.length > 0) await this.afterLocalChange(changed);
    } catch (error) {
      logger.warn('Eşitleme tamamlanamadı; bir sonraki denemede sürecek:', error);
    }
    if (this.enabled) await this.syncLabs(ownerId);
  }

  /** Tahlil alma ve süpürme; hatası ilaç eşitlemesini etkilemez. */
  private async syncLabs(ownerId: string) {
    const labs = this.deps.labs;
    if (!labs) return;
    try {
      await labs.pull(ownerId);
      await labs.sweepIfDue(ownerId);
    } catch (error) {
      logger.warn('Tahliller eşitlenemedi; bir sonraki denemede sürecek:', error);
    }
  }

  /**
   * Tahlil girişini gönderir ve kuyruktan çıkarır. Hata ilaç ve doz girişlerini durdurmaz
   * (ör. kota): giriş kuyrukta kalır, sonraki eşitlemede yeniden denenir.
   */
  private async sendLab(ownerId: string, entry: LabEntry) {
    const labs = this.deps.labs;
    if (!labs) return;
    try {
      await labs.send(ownerId, entry);
      await this.deps.outbox.remove(entry);
    } catch (error) {
      logger.warn('Tahlil gönderilemedi; kuyrukta kalıyor:', error);
    }
  }

  /** Telefonda değişen ilaçların eski hâllerini döner (hatırlatmaları kaldırılacak). */
  private async push(ownerId: string): Promise<Medication[]> {
    const remote = this.deps.remoteFor(ownerId);
    const changed: Medication[] = [];
    for (const entry of await this.deps.outbox.entries()) {
      if (!this.enabled) break;
      if (isLabEntry(entry)) {
        await this.sendLab(ownerId, entry);
        continue;
      }
      try {
        await this.send(remote, entry);
      } catch (error) {
        if (!(error instanceof StaleWriteError)) throw error;
        const id = entry.kind === 'dose' || entry.kind === 'doseUndone' ? '' : entry.id;
        const old = await this.applyLocally(id, error.current);
        if (old) changed.push(old);
      }
      await this.deps.outbox.remove(entry);
    }
    return changed;
  }

  private async send(remote: RemoteMedications, entry: OutboxEntry) {
    if (entry.kind === 'dose') return this.deps.api.recordDose(entry.log, entry.amount);
    if (entry.kind === 'doseUndone') return this.deps.api.undoDose(entry.log, entry.amount);
    if (entry.kind === 'medicationDeleted') return remote.remove(entry.id, entry.at);
    const medication = (await this.deps.local.load()).items.find((item) => item.id === entry.id);
    // Bu arada telefonda silindiyse silme kaydı ayrıca gönderilir.
    if (medication) await remote.update(medication);
  }

  private async pull(ownerId: string): Promise<Medication[]> {
    const cursor = await this.readCursor(ownerId);
    const rows = await this.deps.api.changedSince(ownerId, cursor);
    const changed: Medication[] = [];
    const delivered: DeliveredItem[] = [];
    for (const row of rows) {
      if (!isRecord(row) || typeof row.id !== 'string') continue;
      const old = await this.applyRow(row as Record<string, unknown> & { id: string });
      if (old) changed.push(old);
      if (row.delivered_at === null && row.deleted_at === null) {
        delivered.push({ id: row.id, server_updated_at: String(row.server_updated_at) });
      }
    }
    const last = rows.at(-1);
    if (isRecord(last)) await this.saveCursor(ownerId, String(last.server_updated_at));
    if (delivered.length > 0) await this.deps.api.markDelivered(delivered);
    return changed;
  }

  /** Sunucudaki satırı telefona uygular; telefondaki daha yeni sürüm ezilmez. */
  private async applyRow(row: Record<string, unknown> & { id: string }) {
    if (await this.deps.outbox.hasPendingMedication(row.id)) return null;
    const deleted = row.deleted_at !== null && row.deleted_at !== undefined;
    const incoming = deleted ? null : parseMedicationRow(row);
    if (!deleted && !incoming) return null;
    const local = await this.find(row.id);
    if (local && incoming && Date.parse(incoming.updatedAt) < Date.parse(local.updatedAt)) {
      return null;
    }
    return this.applyLocally(row.id, incoming && withLocalReminder(row, incoming, local));
  }

  /**
   * Telefondaki kopyayı sunucudaki hâle getirir (`null`: silindi). Değişen ilacın
   * eski hâlini döner; değişiklik yoksa `null`.
   */
  private async applyLocally(id: string, current: Medication | null): Promise<Medication | null> {
    const local = await this.find(id);
    if (!current) {
      if (local) await this.deps.local.remove(id);
      return local;
    }
    const next = { ...current, photoFile: localPhotoFor(local, current) };
    if (local && JSON.stringify(local) === JSON.stringify(next)) return null;
    if (local) await this.deps.local.update(next);
    else await this.deps.local.add(next);
    return local ?? next;
  }

  private async afterLocalChange(changed: Medication[]) {
    const medications = (await this.deps.local.load()).items;
    try {
      for (const old of changed) await this.deps.reminders.cancelMedication(old);
      await this.deps.reminders.sync(medications);
    } catch (error) {
      logger.warn('Eşitlemeden sonra hatırlatmalar kurulamadı:', error);
    }
    for (const listener of this.listeners) listener(medications);
  }

  private async find(id: string) {
    return (await this.deps.local.load()).items.find((item) => item.id === id) ?? null;
  }

  private async readCursor(ownerId: string): Promise<string | null> {
    const parsed = safeJsonParse((await this.deps.store.getItem(STATE_KEY)) ?? '');
    const state = stateSchema.safeParse(parsed.ok ? parsed.value : null);
    return state.success && state.data.ownerId === ownerId ? state.data.cursor : null;
  }

  private saveCursor(ownerId: string, cursor: string) {
    return this.deps.store.setItem(STATE_KEY, JSON.stringify({ ownerId, cursor }));
  }
}
