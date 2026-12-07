import { z } from 'zod';

import { StaleLabWriteError } from '@/errors';
import type { LabFile, LabResult } from '@/models';
import { isRecord, safeJsonParse } from '@/utils/json';
import { parseLabRow } from '@/validation/lab-rows';

import type { LabFileSync } from './LabFileSync';
import type { KeyValueStore } from './local/LocalDeviceStore';
import type { LabEntry, Outbox } from './Outbox';
import type { Clock, LabFileStore } from './ports';
import type { LabRowsApi } from './remote-ports';
import type { LabResultRepository } from './repositories';

/** Sunucudaki tahliller; silme anı verilebilir (kuyruktaki silme, yapıldığı anla gider). */
type RemoteLabs = LabResultRepository & { remove(id: string, at?: string): Promise<void> };

export type LabSyncDependencies = {
  /** Telefondaki depo, kuyruksuz: sunucudan gelen değişiklik yeniden kuyruğa girmesin. */
  local: LabResultRepository;
  remoteFor: (ownerId: string) => RemoteLabs;
  rows: Pick<LabRowsApi, 'changedSince'>;
  files: Pick<LabFileSync, 'sweep'>;
  /** Telefondaki dosyalar: başka yerde kaldırılan sayfa ve tahlil telefondan da silinir. */
  device: Pick<LabFileStore, 'removeFiles' | 'removeLab'>;
  outbox: Outbox;
  store: KeyValueStore;
  now: Clock;
};

type Listener = (labs: LabResult[]) => void;

const STATE_KEY = 'labSyncState';
const SWEEP_KEY = 'labSweep';
const SWEEP_INTERVAL_MS = 24 * 60 * 60 * 1000;
const cursorSchema = z.object({ ownerId: z.string(), cursor: z.string().nullable() });
const sweepSchema = z.object({ ownerId: z.string(), at: z.string() });

/**
 * Sunucudaki sayfaya telefondaki dosyanın adını ekler. Dosya her telefonun kendisinindir;
 * sayfa telefonda varsa ve sunucudaki aynı yüklemeyse (ya da henüz yolu yoksa) korunur.
 */
function withLocalFiles(local: LabResult | null, incoming: LabResult): LabResult {
  const files = incoming.files.map((file): LabFile => {
    const mine = local?.files.find((item) => item.id === file.id);
    if (!mine?.fileName || (mine.path && mine.path !== file.path)) return file;
    return { ...file, fileName: mine.fileName, thumbFile: mine.thumbFile };
  });
  return { ...incoming, files };
}

/** Telefonda kopyası olan sayfanın sunucu yolları boşaltılır (yeniden yüklenecek). */
function withoutStalePath(file: LabFile): LabFile {
  return file.fileName ? { ...file, path: '', thumbPath: '' } : file;
}

function readState<T>(schema: z.ZodType<T>, text: string | null): T | null {
  const parsed = safeJsonParse(text ?? '');
  const result = schema.safeParse(parsed.ok ? parsed.value : null);
  return result.success ? result.data : null;
}

/**
 * Tahlillerin telefon ile sunucu arasındaki eşitlemesi (ADR-041). `SyncService` kuyruktaki
 * tahlil girişlerini buna verir ve her eşitlemede `pull` ile `sweepIfDue`'yu çağırır.
 * İlaçtaki kurallar geçerlidir: son yazan kazanır, kuyrukta bekleyen kayıt ezilmez.
 */
export class LabSync {
  private readonly deps: LabSyncDependencies;
  private readonly listeners = new Set<Listener>();

  constructor(deps: LabSyncDependencies) {
    this.deps = deps;
  }

  subscribe(listener: Listener) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  /** Kuyrukta bekleyen (sunucuya henüz gitmemiş) tahliller. */
  pendingIds() {
    return this.deps.outbox.pendingLabIds();
  }

  /** Kuyruk her değiştiğinde bekleyen tahlilleri bildirir; dönen fonksiyon bırakır. */
  subscribePending(listener: (ids: Set<string>) => void) {
    return this.deps.outbox.onChange(() => {
      void this.deps.outbox.pendingLabIds().then(listener);
    });
  }

  /** Girişi gönderir. Ağ ve sunucu hataları fırlatılır; giriş kuyrukta kalır. */
  async send(ownerId: string, entry: LabEntry) {
    const remote = this.deps.remoteFor(ownerId);
    try {
      if (entry.kind === 'labResultDeleted') return await remote.remove(entry.id, entry.at);
      const lab = await this.find(entry.id);
      // Bu arada telefonda silindiyse silme kaydı ayrıca gönderilir.
      if (lab) await remote.save(lab);
    } catch (error) {
      if (!(error instanceof StaleLabWriteError)) throw error;
      if (await this.applyLocally(entry.id, error.current)) await this.notify();
    }
  }

  /** İmleçten sonra değişen tahlilleri telefona uygular. */
  async pull(ownerId: string) {
    const state = readState(cursorSchema, await this.deps.store.getItem(STATE_KEY));
    const cursor = state?.ownerId === ownerId ? state.cursor : null;
    const rows = await this.deps.rows.changedSince(ownerId, cursor);
    const pending = await this.deps.outbox.pendingLabIds();
    let changed = false;
    for (const row of rows) {
      if (!isRecord(row) || typeof row.id !== 'string' || pending.has(row.id)) continue;
      if (await this.applyRow(row.id, row)) changed = true;
    }
    const last = rows.at(-1);
    if (isRecord(last)) {
      const next = { ownerId, cursor: String(last.server_updated_at) };
      await this.deps.store.setItem(STATE_KEY, JSON.stringify(next));
    }
    if (changed) await this.notify();
  }

  /**
   * Rıza sonradan verilince telefondaki bütün tahliller bir kez kuyruğa girer. Rıza daha
   * önce geri alındıysa sunucudaki dosyalar silinmiştir: telefonda kopyası olan sayfaların
   * eski yolları boşaltılır ki yeniden yüklensinler.
   */
  async enqueueAll() {
    for (const lab of (await this.deps.local.load()).items) {
      if (lab.files.some((file) => file.fileName && file.path)) {
        await this.deps.local.save({ ...lab, files: lab.files.map(withoutStalePath) });
      }
      await this.deps.outbox.enqueue({ kind: 'labResult', id: lab.id });
    }
  }

  /**
   * Yetim süpürmesi günde en fazla bir kez (ADR-042). Telefondaki ve kuyrukta bekleyen
   * tahliller canlı sayılır; silinmiş tahlillerin klasörleri de süpürülür.
   */
  async sweepIfDue(ownerId: string) {
    const now = this.deps.now();
    const last = readState(sweepSchema, await this.deps.store.getItem(SWEEP_KEY));
    if (last?.ownerId === ownerId && now.getTime() - Date.parse(last.at) < SWEEP_INTERVAL_MS) {
      return;
    }
    const [labs, pending] = await Promise.all([
      this.deps.local.load(),
      this.deps.outbox.pendingLabIds(),
    ]);
    const active = new Set([...labs.items.map((lab) => lab.id), ...pending]);
    await this.deps.files.sweep(ownerId, active);
    await this.deps.store.setItem(SWEEP_KEY, JSON.stringify({ ownerId, at: now.toISOString() }));
  }

  private async applyRow(id: string, row: Record<string, unknown>) {
    const deleted = row.deleted_at !== null && row.deleted_at !== undefined;
    const incoming = deleted ? null : parseLabRow(row);
    if (!deleted && !incoming) return false;
    const local = await this.find(id);
    if (local && incoming && Date.parse(incoming.updatedAt) < Date.parse(local.updatedAt)) {
      return false;
    }
    return this.applyLocally(id, incoming);
  }

  /** Telefondaki kopyayı sunucudaki hâle getirir (`null`: silindi); değiştiyse `true`. */
  private async applyLocally(id: string, current: LabResult | null) {
    const local = await this.find(id);
    if (!current) {
      if (!local) return false;
      await this.deps.local.remove(id);
      this.deps.device.removeLab(id);
      return true;
    }
    const next = withLocalFiles(local, current);
    if (local && JSON.stringify(local) === JSON.stringify(next)) return false;
    await this.deps.local.save(next);
    const kept = new Set(next.files.flatMap((file) => [file.fileName, file.thumbFile]));
    const gone = (local?.files ?? [])
      .flatMap((file) => [file.fileName, file.thumbFile])
      .filter((name) => name && !kept.has(name));
    if (gone.length > 0) this.deps.device.removeFiles(id, gone);
    return true;
  }

  private async find(id: string) {
    return (await this.deps.local.load()).items.find((item) => item.id === id) ?? null;
  }

  private async notify() {
    const labs = (await this.deps.local.load()).items;
    for (const listener of this.listeners) listener(labs);
  }
}
