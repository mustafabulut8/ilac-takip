import { logger } from '@/utils/logger';

import type { Clock } from './ports';

/** Önbellek klasörü (gerçeği: `cached-file.ts` içindeki `ExpoCacheFolder`; testte bellek). */
export interface CacheFolder {
  /** Klasördeki dosyalar ve son değişiklik anları (ms; bilinmiyorsa null). */
  entries(): { name: string; modifiedAt: number | null }[];
  remove(name: string): void;
  clear(): void;
}

/** Önbellekteki tahlil dosyası bu kadar eskiyse açılışta silinir. */
const MAX_AGE_MS = 24 * 60 * 60 * 1000;

/**
 * Sunucudan açılmak ya da paylaşılmak için indirilen tahlil dosyaları `Paths.cache/labs/`
 * altında durur (ADR-043). Hastanın sağlık verisi telefonda birikmesin diye açılışta 24
 * saatten eskiler, çıkışta ve hesap değişiminde hepsi silinir. Hata uygulamayı durdurmaz.
 */
export class LabFileCache {
  private readonly folder: CacheFolder;
  private readonly now: Clock;

  constructor(folder: CacheFolder, now: Clock) {
    this.folder = folder;
    this.now = now;
  }

  /** Eski dosyaları siler; silinen sayısını döner. */
  removeExpired(): number {
    const limit = this.now().getTime() - MAX_AGE_MS;
    let removed = 0;
    try {
      for (const entry of this.folder.entries()) {
        if (entry.modifiedAt !== null && entry.modifiedAt >= limit) continue;
        this.folder.remove(entry.name);
        removed += 1;
      }
    } catch (error) {
      logger.warn('Tahlil önbelleği temizlenemedi:', error);
    }
    return removed;
  }

  clear() {
    try {
      this.folder.clear();
    } catch (error) {
      logger.warn('Tahlil önbelleği silinemedi:', error);
    }
  }
}
