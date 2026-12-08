import { useState } from 'react';

import { formatDateInput, fromDateInput, toDateInput } from '@/utils/date-input';

/** Ortak tarih alanının (`DateField`) beklediği durum: yazılan metin, değişim, "Bugün", uyarı. */
export type DateFieldState = {
  text: string;
  onChange: (text: string) => void;
  onToday: () => void;
  error?: string;
};

/**
 * Rakamla yazılan tarih (ADR-041). Kullanıcı yazana kadar `day` (YYYY-MM-DD) gösterilir;
 * yazınca noktalar eklenir ve tarih takvimde varsa `onDay` ile bildirilir. Tahlil formu ve
 * rapor dönemi aynı kancayı kullanır.
 */
export function useDateText(day: string, today: string, onDay: (day: string) => void) {
  const [typed, setTyped] = useState<string | null>(null);
  const text = typed ?? toDateInput(day);

  const onChange = (raw: string) => {
    const formatted = formatDateInput(raw);
    setTyped(formatted);
    const parsed = fromDateInput(formatted);
    if (parsed) onDay(parsed);
  };

  return {
    text,
    onChange,
    onToday: () => onChange(toDateInput(today)),
    /** Yazılanı bırakıp yeniden `day`'i gösterir. */
    reset: () => setTyped(null),
  };
}
