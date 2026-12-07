// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/lab-result.ts
import { formatDayMonthYear } from '../utils/date.ts';

/**
 * Tahlillerim (ADR-041). Uygulama yalnızca dosyayı ve kullanıcının yazdığı bilgiyi saklar;
 * tahlil değerleri hiçbir zaman okunmaz ve yorumlanmaz (ADR-028). Bu yüzden modelde değer,
 * birim veya "normal aralık" alanı yoktur.
 */
export const LAB_KINDS = ['kan', 'idrar', 'goruntuleme', 'diger'] as const;
export type LabKind = (typeof LAB_KINDS)[number];

export const LAB_KIND_LABELS: Record<LabKind, string> = {
  kan: 'Kan',
  idrar: 'İdrar',
  goruntuleme: 'Görüntüleme',
  diger: 'Diğer',
};

/** Bir tahlile eklenebilecek en fazla dosya (sayfa). */
export const MAX_LAB_FILES = 10;

/** Metin alanlarının en fazla uzunluğu. */
export const LAB_TEXT_LIMITS = { title: 80, place: 80, note: 500 } as const;

export type LabFileKind = 'image' | 'pdf';

export type LabFile = {
  id: string;
  kind: LabFileKind;
  /** Telefondaki dosyanın adı; dosya telefonda yoksa boş (yalnızca sunucuda). */
  fileName: string;
  /** Telefondaki küçük resmin adı; PDF'te boş. */
  thumbFile: string;
  /** Sunucudaki yol; henüz yüklenmediyse boş. */
  path: string;
  thumbPath: string;
  sizeBytes: number;
  /** PDF'in özgün adı (kartta gösterilir); fotoğrafta boş. */
  displayName: string;
};

export type LabResult = {
  id: string;
  title: string;
  kind: LabKind;
  /** Tahlilin yapıldığı gün (YYYY-MM-DD); gruplama buna göre yapılır. */
  takenOn: string;
  place: string;
  note: string;
  /** Sıralı sayfalar; ilk dosya kartın küçük resmidir. */
  files: LabFile[];
  /** Ekleyen kişi (aile eklediyse onun kimliği); telefonda eklenen kayıtta boş. */
  createdBy: string | null;
  createdAt: string;
  updatedAt: string;
};

/** Formdaki bilgiler (dosyalar ayrı yönetilir). */
export type LabResultDraft = Pick<LabResult, 'title' | 'kind' | 'takenOn' | 'place' | 'note'>;

const DEFAULT_TITLES: Record<LabKind, string> = {
  kan: 'Kan tahlili',
  idrar: 'İdrar tahlili',
  goruntuleme: 'Görüntüleme',
  diger: 'Tahlil',
};

/** Türün aramada da kullanılan adı: "Kan tahlili", "Görüntüleme". */
export function labKindName(kind: LabKind) {
  return DEFAULT_TITLES[kind];
}

/** Başlık boş bırakılınca önerilen başlık: "Kan tahlili – 6 Aralık 2026". */
export function defaultLabTitle(kind: LabKind, day: Date) {
  return `${DEFAULT_TITLES[kind]} – ${formatDayMonthYear(day)}`;
}
