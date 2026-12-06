import { useEffect, useRef } from 'react';

import { doseAnnouncer, notificationService } from '@/services';

import { useMedications } from './useMedications';

/**
 * Uygulama açıkken gelen doz bildiriminde ilacın adı, dozu ve aç/tok bilgisi seçilen dilde
 * okunur (ADR-039). Veri yüklenmeden dinlenmez; ilaç listesi değişince yeniden abone olunmaz.
 */
export function useDoseAnnouncements(isLoaded: boolean) {
  const { medications } = useMedications();
  const latest = useRef(medications);

  useEffect(() => {
    latest.current = medications;
  }, [medications]);

  useEffect(() => {
    if (!isLoaded) return;
    return notificationService.subscribeToDoseArrivals((arrival) => {
      void doseAnnouncer.announce(arrival, latest.current);
    });
  }, [isLoaded]);
}
