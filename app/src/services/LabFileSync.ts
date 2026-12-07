import type { LabFile, LabResult } from '@/models';
import { labFilePathFor, labThumbPathFor } from '@/utils/lab-files';
import { labMimeTypeOf } from '@/utils/lab-share';
import { logger } from '@/utils/logger';

import type { Clock } from './ports';
import type { LabStorageApi } from './remote-ports';

/** Telefondaki tahlil dosyasının adresi (gerçeği: `LabFileDevice.uriOf`). */
export type LocalLabFileUris = { uriOf(labId: string, fileName: string): string };

/** Satırı olmayan klasördeki dosya bu kadar eskiyse yetim sayılır (sürmekte olan yükleme korunur). */
const ORPHAN_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Tahlil dosyalarının kovaya gitmesi ve temizliği (ADR-041, ADR-042). Sıra hep "önce dosya,
 * sonra satır"dır; arada kalan işlerin bıraktığı yetim dosyalar üç katmanda silinir:
 * telafi (`ensureUploaded`), satırdan sonra (`removeStale`) ve günlük süpürme (`sweep`).
 */
export class LabFileSync {
  constructor(
    private readonly storage: LabStorageApi,
    private readonly local: LocalLabFileUris,
    private readonly now: Clock,
  ) {}

  /**
   * Sunucuda yolu olmayan sayfaları yükler, yolları doldurulmuş tahlili döner. Bir yükleme
   * başarısız olursa bu denemede yüklenenler silinir (telafi) ve hata fırlatılır.
   */
  async ensureUploaded(lab: LabResult, ownerId: string): Promise<LabResult> {
    if (lab.files.every((file) => file.path || !file.fileName)) return lab;
    const uploaded: string[] = [];
    try {
      const files: LabFile[] = [];
      for (const file of lab.files) files.push(await this.uploadFile(lab, file, ownerId, uploaded));
      return { ...lab, files };
    } catch (error) {
      await this.quietly('Yarım kalan tahlil yüklemesi geri alınamadı:', () =>
        this.storage.remove(uploaded),
      );
      throw error;
    }
  }

  /** Satır yazıldıktan sonra tahlilin klasöründe satırda olmayan dosyaları siler. */
  async removeStale(lab: LabResult, ownerId: string): Promise<void> {
    const keep = new Set(lab.files.flatMap((file) => [file.path, file.thumbPath]));
    await this.quietly('Eski tahlil dosyaları silinemedi:', async () => {
      const stale = (await this.storage.list(`${ownerId}/${lab.id}`))
        .map((item) => item.path)
        .filter((path) => !keep.has(path));
      if (stale.length > 0) await this.storage.remove(stale);
    });
  }

  /** Tek tahlil silinince klasörünü boşaltır; başaramazsa süpürme sonra temizler. */
  async removeLab(labId: string, ownerId: string): Promise<void> {
    await this.quietly('Silinen tahlilin dosyaları silinemedi:', async () => {
      const paths = (await this.storage.list(`${ownerId}/${labId}`)).map((item) => item.path);
      if (paths.length > 0) await this.storage.remove(paths);
    });
  }

  /** Rıza geri alınırken sahibin bütün tahlil dosyalarını siler; hata fırlatır. */
  async removeAll(ownerId: string): Promise<void> {
    for (const folder of await this.storage.folders(ownerId)) {
      const paths = (await this.storage.list(`${ownerId}/${folder}`)).map((item) => item.path);
      if (paths.length > 0) await this.storage.remove(paths);
    }
  }

  /**
   * Yetim süpürme: `activeIds` dışındaki (satırı olmayan, silinmiş ya da kuyrukta bekleyen
   * olmayan) klasörlerde 24 saatten eski dosyaları siler. Silinen dosya sayısını döner.
   */
  async sweep(ownerId: string, activeIds: ReadonlySet<string>): Promise<number> {
    let removed = 0;
    await this.quietly('Yetim tahlil dosyaları temizlenemedi:', async () => {
      const limit = this.now().getTime() - ORPHAN_AGE_MS;
      for (const folder of await this.storage.folders(ownerId)) {
        if (activeIds.has(folder)) continue;
        const old = (await this.storage.list(`${ownerId}/${folder}`))
          .filter((item) => !item.createdAt || Date.parse(item.createdAt) < limit)
          .map((item) => item.path);
        if (old.length === 0) continue;
        await this.storage.remove(old);
        removed += old.length;
      }
    });
    return removed;
  }

  private async uploadFile(lab: LabResult, file: LabFile, ownerId: string, uploaded: string[]) {
    if (file.path || !file.fileName) return file;
    const path = labFilePathFor(ownerId, lab.id, file.id, file.kind);
    await this.storage.upload(
      path,
      this.local.uriOf(lab.id, file.fileName),
      labMimeTypeOf(file.kind),
    );
    uploaded.push(path);
    let thumbPath = '';
    if (file.thumbFile) {
      thumbPath = labThumbPathFor(ownerId, lab.id, file.id);
      await this.storage.upload(thumbPath, this.local.uriOf(lab.id, file.thumbFile), 'image/jpeg');
      uploaded.push(thumbPath);
    }
    return { ...file, path, thumbPath };
  }

  private async quietly(message: string, work: () => Promise<void>) {
    try {
      await work();
    } catch (error) {
      logger.warn(message, error);
    }
  }
}
