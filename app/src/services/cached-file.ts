import { Directory, File, Paths } from 'expo-file-system';

import { AppError } from '@/errors';

/** Sunucudan indirilen tahlil dosyalarının önbellek klasörü (çıkışta silinir; ADR-041). */
const CACHE_FOLDER = 'tahlil';

/**
 * Görüntüleyici ve paylaşma yerel dosya ister. Telefondaki dosya olduğu gibi kullanılır;
 * sunucudaki (imzalı adres) önce önbelleğe indirilir. Adaptör: yalnızca telefonda çalışır.
 */
export async function localFileOf(uri: string, fileName: string): Promise<File> {
  if (!/^https?:/i.test(uri)) return new File(uri);
  const folder = new Directory(Paths.cache, CACHE_FOLDER);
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
