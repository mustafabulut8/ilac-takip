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
  /** Bir ya da daha çok tür (kan + idrar); tekrarsız, `LAB_KINDS` sırasında. */
  kinds: LabKind[];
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
export type LabResultDraft = Pick<LabResult, 'title' | 'kinds' | 'takenOn' | 'place' | 'note'>;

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

/**
 * Başlık boş bırakılınca önerilen başlık: "Kan tahlili – 6 Aralık 2026". Birden çok türde
 * "Tahlil – 6 Aralık 2026".
 */
export function defaultLabTitle(kinds: readonly LabKind[], day: Date) {
  const [only] = kinds;
  const name = kinds.length === 1 && only ? DEFAULT_TITLES[only] : DEFAULT_TITLES.diger;
  return `${name} – ${formatDayMonthYear(day)}`;
}

/** Türler tekrarsız ve `LAB_KINDS` sırasında; bilinmeyen değer atılır. */
export function normalizeLabKinds(kinds: readonly string[]): LabKind[] {
  return LAB_KINDS.filter((kind) => kinds.includes(kind));
}

/**
 * Tür düğmesine dokunma: seçiliyse çıkar, değilse eklenir. Formun varsayılanı olan tek
 * başına "Diğer", seçilen türe yerini bırakır.
 */
export function toggleLabKind(kinds: readonly LabKind[], kind: LabKind): LabKind[] {
  if (kinds.includes(kind)) return kinds.filter((item) => item !== kind);
  const base = kinds.length === 1 && kinds[0] === 'diger' ? [] : kinds;
  return normalizeLabKinds([...base, kind]);
}

/** Kartta ve PDF'te: "Kan, İdrar". */
export function labKindsLabel(kinds: readonly LabKind[]) {
  return kinds.map((kind) => LAB_KIND_LABELS[kind]).join(', ');
}
