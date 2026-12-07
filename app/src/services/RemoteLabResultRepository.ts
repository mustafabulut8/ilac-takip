import { StaleLabWriteError } from '@/errors';
import type { LabResult } from '@/models';
import { isRecord } from '@/utils/json';
import { parseLabRow, toLabRow } from '@/validation/lab-rows';

import type { LabFileSync } from './LabFileSync';
import type { Clock } from './ports';
import type { LabRowsApi } from './remote-ports';
import type { LabResultRepository, Loaded } from './repositories';

type LabFiles = Pick<LabFileSync, 'ensureUploaded' | 'removeStale' | 'removeLab'>;

/**
 * Bir kişinin sunucudaki tahlilleri (`ownerId`; ADR-041). Hastanın telefonunda eşitleme,
 * aile tarafında doğrudan bu sınıf kullanılır.
 *
 * Sıra hep "önce dosya, sonra satır"dır (`LabFileSync`); satır yazılınca satırda olmayan
 * dosyalar, silinince tahlilin klasörü kovadan temizlenir (ADR-042). Sunucu eski sürümü
 * atlarsa satır yeniden okunur ve güncel hâliyle `StaleLabWriteError` fırlatılır.
 */
export class RemoteLabResultRepository implements LabResultRepository {
  private readonly rows: LabRowsApi;
  private readonly ownerId: string;
  private readonly now: Clock;
  private readonly files?: LabFiles;

  constructor(rows: LabRowsApi, ownerId: string, now: Clock, files?: LabFiles) {
    this.rows = rows;
    this.ownerId = ownerId;
    this.now = now;
    this.files = files;
  }

  async load(): Promise<Loaded<LabResult>> {
    const rows = await this.rows.list(this.ownerId);
    const items = rows.map(parseLabRow).filter((item): item is LabResult => !!item);
    const invalid = rows.length - items.length;
    return { items, warnings: invalid > 0 ? [`Sunucudaki ${invalid} tahlil okunamadı.`] : [] };
  }

  async save(lab: LabResult) {
    const toSend = this.files ? await this.files.ensureUploaded(lab, this.ownerId) : lab;
    const written = await this.rows.write(toLabRow(toSend, this.ownerId));
    if (!written) await this.throwStale(lab.id);
    await this.files?.removeStale(toSend, this.ownerId);
    return toSend;
  }

  /** `at`: silinme anı; telefondaki kuyruk silmenin yapıldığı anı verir. */
  async remove(id: string, at = this.now().toISOString()) {
    const written = await this.rows.softDelete(id, at);
    if (!written) await this.throwStale(id);
    await this.files?.removeLab(id, this.ownerId);
  }

  private async throwStale(id: string): Promise<never> {
    const row = await this.rows.fetch(id);
    const deleted = !isRecord(row) || (row.deleted_at !== null && row.deleted_at !== undefined);
    throw new StaleLabWriteError(id, deleted ? null : parseLabRow(row));
  }
}
