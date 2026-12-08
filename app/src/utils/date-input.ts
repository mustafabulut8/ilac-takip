import { parseDate } from './date';

/**
 * Ortak tarih alanı (`components/form/date-field.tsx`, ADR-041): kullanıcı yalnızca rakam
 * yazar, noktalar kendiliğinden eklenir ("07122026" → "07.12.2026"). Saf fonksiyonlar;
 * doğrulama mesajları `validation/date-input.ts`'te.
 */

const INPUT_PATTERN = /^(\d{2})\.(\d{2})\.(\d{4})$/;

/**
 * Yazılan metni GG.AA.YYYY biçimine koyar. Nokta yalnızca ardından rakam gelince eklenir;
 * böylece silerken nokta geri gelmez.
 */
export function formatDateInput(text: string) {
  const digits = text.replace(/\D/g, '').slice(0, 8);
  const parts = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)];
  return parts.filter(Boolean).join('.');
}

/** "2026-12-07" → "07.12.2026"; geçersiz günde boş. */
export function toDateInput(day: string) {
  if (!parseDate(day)) return '';
  const [year, month, date] = day.split('-');
  return `${date}.${month}.${year}`;
}

/** "07.12.2026" → "2026-12-07"; eksik ya da takvimde olmayan tarihte null. */
export function fromDateInput(text: string) {
  const match = INPUT_PATTERN.exec(text);
  if (!match) return null;
  const day = `${match[3]}-${match[2]}-${match[1]}`;
  return parseDate(day) ? day : null;
}
