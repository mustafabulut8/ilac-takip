import type { LabFile, LabResult } from '@/models';
import type { LabFileStore, StoredLabFile } from '@/services/ports';
import type { LabRowsApi } from '@/services/remote-ports';
import type { LabResultRepository, Loaded } from '@/services/repositories';
import type { LabRow } from '@/validation/lab-rows';

/** Telefondaki tahlil dosyalarının sahtesi: kaydedilen ve silinen adları tutar. */
export class FakeLabFiles implements LabFileStore {
  readonly saved: string[] = [];
  readonly removed: string[] = [];
  readonly removedLabs: string[] = [];
  /** Kaynak adresine göre kaydedilen dosyanın boyutu; yoksa 1000 bayt. */
  sizes: Record<string, number> = {};
  failOn: string | null = null;

  async saveImage(sourceUri: string, labId: string, fileId: string): Promise<StoredLabFile> {
    return this.save(sourceUri, labId, `${fileId}.jpg`, `${fileId}-k.jpg`);
  }

  async savePdf(sourceUri: string, labId: string, fileId: string): Promise<StoredLabFile> {
    return this.save(sourceUri, labId, `${fileId}.pdf`, '');
  }

  removeFiles(labId: string, fileNames: string[]) {
    this.removed.push(...fileNames.filter(Boolean).map((name) => `${labId}/${name}`));
  }

  removeLab(labId: string) {
    this.removedLabs.push(labId);
  }

  private save(sourceUri: string, labId: string, fileName: string, thumbFile: string) {
    if (this.failOn === sourceUri) throw new Error('dosya hatası');
    this.saved.push(`${labId}/${fileName}`);
    return { fileName, thumbFile, sizeBytes: this.sizes[sourceUri] ?? 1000 };
  }
}

/** Bellekteki tahlil deposu. */
export class MemoryLabResults implements LabResultRepository {
  items: LabResult[] = [];
  failSave = false;

  async load(): Promise<Loaded<LabResult>> {
    return { items: [...this.items], warnings: [] };
  }

  async save(lab: LabResult): Promise<LabResult | void> {
    if (this.failSave) throw new Error('yazma hatası');
    const others = this.items.filter((item) => item.id !== lab.id);
    this.items = this.items.some((item) => item.id === lab.id)
      ? this.items.map((item) => (item.id === lab.id ? lab : item))
      : [...others, lab];
  }

  async remove(id: string) {
    this.items = this.items.filter((item) => item.id !== id);
  }
}

export function makeLabFile(id: string, overrides: Partial<LabFile> = {}): LabFile {
  return {
    id,
    kind: 'image',
    fileName: `${id}.jpg`,
    thumbFile: `${id}-k.jpg`,
    path: '',
    thumbPath: '',
    sizeBytes: 1000,
    displayName: '',
    ...overrides,
  };
}

export function makeLab(id: string, overrides: Partial<LabResult> = {}): LabResult {
  return {
    id,
    title: `Tahlil ${id}`,
    kinds: ['kan'],
    takenOn: '2026-12-01',
    place: '',
    note: '',
    files: [makeLabFile(`${id}-1`)],
    createdBy: null,
    createdAt: '2026-12-01T09:00:00.000Z',
    updatedAt: '2026-12-01T09:00:00.000Z',
    ...overrides,
  };
}

/** Açma ve paylaşma çağrılarını kaydeder: [işlem, tahlil, (sayfa), adres(ler)]. */
export class FakeLabSharing {
  calls: string[][] = [];
  failWith: Error | null = null;

  private record(call: string[]) {
    if (this.failWith) throw this.failWith;
    this.calls.push(call);
  }

  async open(lab: LabResult, file: LabFile, uri: string | null) {
    this.record(['open', lab.id, file.id, String(uri)]);
  }

  async sharePage(lab: LabResult, file: LabFile, uri: string | null) {
    this.record(['sharePage', lab.id, file.id, String(uri)]);
  }

  async share(lab: LabResult, uris: (string | null)[]) {
    this.record(['share', lab.id, uris.join(',')]);
  }
}

type LabRowRecord = Record<string, unknown> & { id: string };

/**
 * Sunucudaki `lab_results` tablosu: tetikleyicinin kuralları (son yazan kazanır, silinen
 * geri gelmez, silinince dosyalar boşalır) ve sunucu saati (`server_updated_at`).
 */
export class FakeLabRows implements LabRowsApi {
  readonly rows = new Map<string, LabRowRecord>();
  /** true iken her istek ağ hatası verir. */
  offline = false;
  /** Bu kimliklere yazma sunucu kuralına takılır (ör. kota). */
  readonly rejectWith = new Map<string, Error>();
  private tick = 0;

  private serverNow() {
    this.tick += 1;
    return `2026-12-07T09:00:00.${String(this.tick).padStart(6, '0')}+00:00`;
  }

  /** Aile üyesinin (ya da başka cihazın) yazması. */
  familyWrite(row: Record<string, unknown> & { id: string }) {
    this.rows.set(row.id, {
      ...this.rows.get(row.id),
      ...row,
      server_updated_at: this.serverNow(),
    });
  }

  async list(ownerId: string) {
    this.assertOnline();
    return [...this.rows.values()].filter(
      (row) => row.owner_id === ownerId && row.deleted_at === null,
    );
  }

  async write(row: LabRow) {
    this.assertOnline();
    const rejection = this.rejectWith.get(row.id);
    if (rejection) throw rejection;
    const existing = this.rows.get(row.id);
    if (existing && Date.parse(row.updated_at) < Date.parse(String(existing.updated_at))) {
      return false;
    }
    const deletedAt = existing?.deleted_at ?? null;
    this.rows.set(row.id, {
      ...existing,
      ...row,
      created_by: existing?.created_by ?? null,
      deleted_at: deletedAt,
      ...(deletedAt ? { files: [] } : {}),
      server_updated_at: this.serverNow(),
    });
    return true;
  }

  async softDelete(id: string, at: string) {
    this.assertOnline();
    const existing = this.rows.get(id);
    if (!existing || Date.parse(at) < Date.parse(String(existing.updated_at))) return false;
    this.rows.set(id, {
      ...existing,
      title: '-',
      files: [],
      deleted_at: existing.deleted_at ?? at,
      updated_at: at,
      server_updated_at: this.serverNow(),
    });
    return true;
  }

  async fetch(id: string) {
    this.assertOnline();
    return this.rows.get(id) ?? null;
  }

  async changedSince(ownerId: string, cursor: string | null) {
    this.assertOnline();
    return [...this.rows.values()]
      .filter((row) => row.owner_id === ownerId)
      .filter((row) => !cursor || String(row.server_updated_at) > cursor)
      .sort((a, b) => String(a.server_updated_at).localeCompare(String(b.server_updated_at)));
  }

  private assertOnline() {
    if (this.offline) throw new Error('ağ yok');
  }
}
