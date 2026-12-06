import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';

import { doseCalculator } from '@/services';

import { useMedications } from './useMedications';

const SAVE_FAILED = 'Kaydedilemedi. Lütfen tekrar deneyin.';

/**
 * Doz kararları: "Aldım", "Bu dozu atla" ve "Geri al". Sade ana ekran ve İlaç zamanı ekranı
 * aynı kuralı kullanır. Hızlı çift dokunuş iki kez yazmaz (kilit); hatada Türkçe mesaj.
 */
export function useConfirmDose() {
  const { confirmDose, skipDose, undoDose } = useMedications();
  const busy = useRef(false);
  const [error, setError] = useState<string | null>(null);

  /** İşi kilitle çalıştırır; yazıldıysa true döner. */
  const run = async (action: () => Promise<void>): Promise<boolean> => {
    if (busy.current) return false;
    busy.current = true;
    try {
      await action();
      setError(null);
      return true;
    } catch {
      setError(SAVE_FAILED);
      return false;
    } finally {
      busy.current = false;
    }
  };

  /** Dozu kaydeder; başarıda telefon titrer. Kaydedildiyse true döner. */
  const confirm = async (medicationId: string, date: string, time: string) => {
    const saved = await run(() => confirmDose(medicationId, date, time));
    if (saved) await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    return saved;
  };

  return {
    confirm,
    skip: (medicationId: string, date: string, time: string) =>
      run(() => skipDose(medicationId, date, time)),
    undo: (medicationId: string, date: string, time: string) =>
      run(() => undoDose(doseCalculator.logIdOf(medicationId, date, time))),
    /** Doz saatinden 2 saatten önce mi basıldı? Öyleyse önce sorulur (ADR-030). */
    isVeryEarly: (date: string, time: string, now: Date) =>
      doseCalculator.timingIfConfirmedAt(date, time, now)?.kind === 'cok-erken',
    error,
  };
}
