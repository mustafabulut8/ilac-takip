import { fromDateInput } from '@/utils/date-input';

/** Yazılan tarih yarımsa verilen uyarı; ekranlar tarih tamamlanmadan bunu göstermez. */
export const INCOMPLETE_DATE_MESSAGE = 'Tarihi gün, ay ve yıl olarak yazın. Örneğin: 07.12.2026';

/**
 * Ortak tarih alanına (GG.AA.YYYY) yazılan metnin Türkçe uyarısı; geçerliyse undefined.
 * Tahlil tarihi ve rapor dönemi aynı kuralı kullanır; alana özgü sınırlar (gelecek tarih,
 * dönem uzunluğu) çağıranda denetlenir.
 */
export function dateInputError(text: string): string | undefined {
  if (!/^\d{2}\.\d{2}\.\d{4}$/.test(text)) return INCOMPLETE_DATE_MESSAGE;
  const day = fromDateInput(text);
  if (!day) return 'Bu tarih takvimde yok. Gün ve ayı kontrol edin.';
  if (day < '1900-01-01') return 'Yıl 1900 ya da sonrası olmalı.';
  return undefined;
}
