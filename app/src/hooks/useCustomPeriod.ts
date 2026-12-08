import { useState } from 'react';

import type { ReportPeriod } from '@/models';
import { formatDate } from '@/utils/date';
import { periodError } from '@/utils/report-period';
import { dateInputError, INCOMPLETE_DATE_MESSAGE } from '@/validation/date-input';

import { type DateFieldState, useDateText } from './useDateText';

/**
 * Raporun özel dönemi (ADR-035): başlangıç ve bitiş ortak tarih alanıyla (`DateField`)
 * rakamla yazılır. Yarım tarihte alan uyarı vermez, dönem uyarısı tamamlamayı söyler;
 * tamamlanmış ama takvimde olmayan tarih alanın altında yazar.
 */
export function useCustomPeriod(now: Date) {
  const [period, setPeriod] = useState<ReportPeriod>(() => ({
    from: formatDate(now),
    to: formatDate(now),
  }));
  const today = formatDate(now);
  const from = useDateText(period.from, today, (day) => setPeriod((p) => ({ ...p, from: day })));
  const to = useDateText(period.to, today, (day) => setPeriod((p) => ({ ...p, to: day })));

  const fieldOf = (field: typeof from): DateFieldState => ({
    text: field.text,
    onChange: field.onChange,
    onToday: field.onToday,
    error: field.text.length === 10 ? dateInputError(field.text) : undefined,
  });
  const fields = { from: fieldOf(from), to: fieldOf(to) };

  const error = () => {
    if ([from, to].some((field) => field.text.length < 10)) return INCOMPLETE_DATE_MESSAGE;
    if (fields.from.error || fields.to.error) return null;
    return periodError(period, now);
  };

  return {
    period,
    fields,
    /** Dönemin uyarısı; alanın kendi uyarısı varsa null (iki kez yazılmaz). */
    error: error(),
    /** Rapor oluşturulabilir mi: iki tarih de geçerli ve dönem uygun. */
    valid: [from, to].every((field) => !dateInputError(field.text)) && !error(),
    /** Özel seçilince o an görünen dönemden başlanır; yazılanlar bırakılır. */
    startFrom: (start: ReportPeriod) => {
      setPeriod(start);
      from.reset();
      to.reset();
    },
  };
}
