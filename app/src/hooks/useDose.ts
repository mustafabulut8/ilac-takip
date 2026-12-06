import { isSkipped } from '@/models';
import { doseCalculator } from '@/services';

import { useConfirmDose } from './useConfirmDose';
import { useMedications } from './useMedications';
import { useNow } from './useNow';

/**
 * Tek bir dozun ilacı, kaydı, sıradaki doz ve doz kararları (İlaç zamanı ekranı): onay,
 * atlama, geri alma ve çok erken onay sorusu.
 */
export function useDose(medicationId: string, date: string, time: string | undefined) {
  const { isLoaded, medications, doseLogs } = useMedications();
  const now = useNow();
  const actions = useConfirmDose();
  const medication = medications.find((item) => item.id === medicationId);
  const log = doseLogs.find(
    (item) => item.id === doseCalculator.logIdOf(medicationId, date, time ?? ''),
  );
  const today = doseCalculator.getTodayDoses(medications, doseLogs, now);
  /** İlaç ve saat varsa işi yapar; yazıldıysa true döner. */
  const withDose = (action: (id: string, at: string) => Promise<boolean>) => async () =>
    medication && time ? action(medication.id, time) : false;

  return {
    isLoaded,
    now,
    medication,
    isTaken: !!log,
    isSkipped: !!log && isSkipped(log),
    takenAt: log?.takenAt,
    canUndo: !!log && doseCalculator.canUndo(date, now),
    isVeryEarly: !!time && actions.isVeryEarly(date, time, now),
    nextDose: doseCalculator.nextPending(today),
    error: actions.error,
    confirm: withDose((id, at) => actions.confirm(id, date, at)),
    skip: withDose((id, at) => actions.skip(id, date, at)),
    undo: withDose((id, at) => actions.undo(id, date, at)),
  };
}
