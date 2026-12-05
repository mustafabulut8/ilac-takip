import type { ReportPeriod } from '@/models';

import { addDays, formatDate, parseDate } from './date';

export type ReportPreset = 'week' | 'month' | 'quarter';

const PRESET_DAYS: Record<ReportPreset, number> = { week: 7, month: 30, quarter: 90 };
/** Bir yıllık rapor: iki uç dahil en fazla 365 gün. */
const MAX_DAYS = 365;

/** "Son 7 gün" vb.: bugün dahil geriye doğru. */
export function presetPeriod(preset: ReportPreset, now: Date): ReportPeriod {
  return { from: formatDate(addDays(now, 1 - PRESET_DAYS[preset])), to: formatDate(now) };
}

/** Özel dönemin hatası; uygunsa `null`. */
export function periodError(period: ReportPeriod, now: Date): string | null {
  const from = parseDate(period.from);
  const to = parseDate(period.to);
  if (!from || !to) return 'Tarihler okunamadı.';
  if (period.to > formatDate(now)) return 'Bitiş tarihi bugünden sonra olamaz.';
  if (from > to) return 'Başlangıç tarihi bitişten sonra olamaz.';
  if (addDays(from, MAX_DAYS) <= to) return 'Rapor en fazla 1 yıllık olabilir.';
  return null;
}

/** Özel dönem adımlayıcısı: tarihi gün veya ay kadar kaydırır; ay sonu taşmaz (31 Mart − 1 ay = 28 Şubat). */
export function shiftDay(date: string, unit: 'day' | 'month', amount: number): string {
  const day = parseDate(date);
  if (!day) return date;
  if (unit === 'day') return formatDate(addDays(day, amount));
  const lastOfTarget = new Date(day.getFullYear(), day.getMonth() + amount + 1, 0).getDate();
  return formatDate(
    new Date(day.getFullYear(), day.getMonth() + amount, Math.min(day.getDate(), lastOfTarget)),
  );
}
