import type { LabFile, LabResult } from '@/models';

/** Telefondaki tahlil dosyaları (gerçeği: `LabFileDevice`). */
export type LocalLabFiles = {
  has(labId: string, fileName: string): boolean;
  uriOf(labId: string, fileName: string): string;
};

/** Sunucudaki dosyanın imzalı adresi (gerçeği: `PhotoUrls`). */
export type SignedUrls = { urlFor(path: string): Promise<string> };

/**
 * Tahlil sayfasının ve küçük resminin gösterilecek adresi: dosya telefondaysa oradan,
 * değilse (aile ekledi) sunucudaki yolun imzalı adresi. Rıza yoksa sunucu yoktur.
 */
export class LabFileLocator {
  private readonly local: LocalLabFiles;
  private readonly remote: SignedUrls | null;

  constructor(local: LocalLabFiles, remote: SignedUrls | null) {
    this.local = local;
    this.remote = remote;
  }

  async uriOf(lab: LabResult, file: LabFile, which: 'page' | 'thumb'): Promise<string | null> {
    const name = which === 'page' ? file.fileName : file.thumbFile;
    if (name && this.local.has(lab.id, name)) return this.local.uriOf(lab.id, name);
    if (which === 'thumb' && file.kind === 'pdf') return null;
    const path = which === 'page' ? file.path : file.thumbPath;
    return path && this.remote ? this.remote.urlFor(path) : null;
  }
}
