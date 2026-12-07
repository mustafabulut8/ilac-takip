import { Directory, File, Paths } from 'expo-file-system';

import { AppError } from '@/errors';

import type { CacheFolder } from './LabFileCache';

/**
 * Sunucudan indirilen tahlil dosyalarının önbellek klasörü, `Paths.cache/labs/` (ADR-043).
 * Açılışta 24 saatten eskiler, çıkışta ve hesap değişiminde hepsi silinir (`LabFileCache`).
 */
const CACHE_FOLDER = 'labs';

function cacheDirectory() {
  return new Directory(Paths.cache, CACHE_FOLDER);
}

/** `LabFileCache`'in telefondaki klasörü (Adapter). */
export class ExpoCacheFolder implements CacheFolder {
  entries() {
    const folder = cacheDirectory();
    if (!folder.exists) return [];
    return folder.list().map((item) => ({
      name: item.name,
      modifiedAt: item instanceof File ? (item.info().modificationTime ?? null) : null,
    }));
  }

  remove(name: string) {
    const folder = cacheDirectory();
    const file = new File(folder, name);
    if (file.exists) file.delete();
    else {
      const directory = new Directory(folder, name);
      if (directory.exists) directory.delete();
    }
  }

  clear() {
    const folder = cacheDirectory();
    if (folder.exists) folder.delete();
  }
}

/**
 * Görüntüleyici ve paylaşma yerel dosya ister. Telefondaki dosya olduğu gibi kullanılır;
 * sunucudaki (imzalı adres) önce önbelleğe indirilir. Adaptör: yalnızca telefonda çalışır.
 */
export async function localFileOf(uri: string, fileName: string): Promise<File> {
  if (!/^https?:/i.test(uri)) return new File(uri);
  const folder = cacheDirectory();
  if (!folder.exists) folder.create({ intermediates: true, idempotent: true });
  try {
    return await File.downloadFileAsync(uri, new File(folder, fileName), { idempotent: true });
  } catch (error) {
    throw new AppError(
      'Tahlil dosyası indirilemedi',
      'Dosya indirilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.',
      { cause: error },
    );
  }
}

/** İmzalı adresin son parçası: ".../a/p1.jpg?token=…" → "p1.jpg". */
export function fileNameOfUrl(uri: string) {
  const path = uri.split(/[?#]/)[0] ?? '';
  return path.split('/').filter(Boolean).pop() ?? 'dosya';
}
