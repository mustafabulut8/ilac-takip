import type { LabFileKind, LabResult } from '@/models/lab-result';

/** Tahlil dosyalarının sınırları ve sunucu yolları (saf; ADR-042). */

const MB = 1024 * 1024;
/** Dosya başına üst sınır; kova ve tablo da aynı sınırı denetler. */
export const MAX_LAB_FILE_BYTES = 10 * MB;
/** Kişi başına toplam alan ve tahlil sayısı (ücretsiz plandaki 1 GB'a göre). */
export const LAB_QUOTA_BYTES = 100 * MB;
export const MAX_LAB_RESULTS = 200;

export function isWithinFileLimit(bytes: number) {
  return bytes > 0 && bytes <= MAX_LAB_FILE_BYTES;
}

/**
 * Seçilen dosyanın türü: her resim fotoğraftır (kaydederken JPEG'e çevrilir), PDF belgedir;
 * başka tür kabul edilmez. Tür bilinmiyorsa dosya adının uzantısına bakılır.
 */
export function labFileKindOf(mime?: string | null, name?: string | null): LabFileKind | null {
  const type = mime?.toLowerCase() ?? '';
  if (type.startsWith('image/')) return 'image';
  if (type === 'application/pdf') return 'pdf';
  if (type) return null;
  const extension = name?.toLowerCase().split('.').at(-1) ?? '';
  if (extension === 'pdf') return 'pdf';
  return ['jpg', 'jpeg', 'png', 'heic', 'heif', 'webp'].includes(extension) ? 'image' : null;
}

/** Sunucudaki yol: `{sahip}/{tahlil}/{dosya}.jpg|pdf`; ilk klasör erişim kuralının baktığı sahiptir. */
export function labFilePathFor(ownerId: string, labId: string, fileId: string, kind: LabFileKind) {
  return `${ownerId}/${labId}/${fileId}.${kind === 'pdf' ? 'pdf' : 'jpg'}`;
}

export function labThumbPathFor(ownerId: string, labId: string, fileId: string) {
  return `${ownerId}/${labId}/${fileId}-k.jpg`;
}

export type LabLimitProblem = 'too_many' | 'quota';

/** Eklemeden önce kota denetimi: yeni tahlilde sayı, her eklemede toplam boyut. */
export function labLimitProblem(
  labs: LabResult[],
  adding: { newResult: boolean; addBytes: number },
): LabLimitProblem | null {
  if (adding.newResult && labs.length >= MAX_LAB_RESULTS) return 'too_many';
  const used = labs.reduce(
    (sum, lab) => sum + lab.files.reduce((total, file) => total + file.sizeBytes, 0),
    0,
  );
  return used + adding.addBytes > LAB_QUOTA_BYTES ? 'quota' : null;
}
