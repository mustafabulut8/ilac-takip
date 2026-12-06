import { useCallback } from 'react';

import type { Medication } from '@/models';
import { doseAnnouncer } from '@/services';

/**
 * "Dinle" düğmesi: dozu seçilen bildirim dilinde okur ("Standart ses"te Türkçe). Okuma
 * sürerken yeniden basılırsa baştan başlar.
 */
export function useReadAloud() {
  return useCallback((medication: Medication, time: string) => {
    void doseAnnouncer.readAloud(medication, time);
  }, []);
}
