import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import type { CareLink } from '@/models';
import {
  connectivity,
  familyDashboard,
  realtimeMedicationChanges,
  type FamilySnapshot,
  type FamilySummary,
} from '@/services';
import { logger } from '@/utils/logger';

import { useCareLinks } from './useCareLinks';
import { useNow } from './useNow';

export type FamilyPerson = {
  link: CareLink;
  /** `null`: yükleniyor; `'error'`: hiç alınamadı. */
  summary: FamilySummary | 'error' | null;
};

/** En eski okuma anı: panelde "Son güncelleme". */
function oldestOf(snapshots: (FamilySnapshot | 'error')[]) {
  const times = snapshots.flatMap((item) => (item === 'error' ? [] : [item.fetchedAt])).sort();
  return times[0] ?? null;
}

/**
 * Aile Paneli: her bağlı yakın için bugünün özeti. Veri sunucuda bir ilaç veya doz değişince
 * (Realtime), uygulama öne gelince, internet geri gelince ve ekrana dönülünce yeniden okunur. Durumlar okumadan
 * bağımsız olarak saatle (`useNow`, 30 sn) yeniden hesaplanır; okuma başarısız olursa
 * (internet yok) son bilinen veri kalır.
 */
export function useFamilyDashboard() {
  const care = useCareLinks();
  const { links, reload } = care;
  const now = useNow();
  const [snapshots, setSnapshots] = useState<Record<string, FamilySnapshot | 'error'>>({});
  // Her artış verileri yeniden ister.
  const [version, setVersion] = useState(0);
  const refreshSummaries = () => setVersion((current) => current + 1);

  useEffect(() => {
    if (!links) return;
    let active = true;
    Promise.all(
      links.map((link) =>
        familyDashboard
          .snapshotOf(link.personId)
          .then((snapshot): [string, FamilySnapshot | null] => [link.personId, snapshot])
          .catch((error): [string, null] => {
            logger.warn('Yakının özeti alınamadı:', error);
            return [link.personId, null];
          }),
      ),
    ).then((entries) => {
      if (!active) return;
      // Alınamayan yakının son bilinen verisi korunur; hiç yoksa kart hata gösterir.
      setSnapshots((previous) =>
        Object.fromEntries(
          entries.map(([id, snapshot]) => [id, snapshot ?? previous[id] ?? 'error']),
        ),
      );
    });
    return () => {
      active = false;
    };
  }, [links, version]);

  useEffect(() => {
    if (!links) return;
    const stops = links.map((link) =>
      realtimeMedicationChanges.subscribe(link.personId, refreshSummaries),
    );
    return () => stops.forEach((stop) => stop());
  }, [links]);

  // Öne gelince özetler; internet geri gelince bağlantılar da yeniden okunur ("Bağlı
  // yakınlar alınamadı" ve hata kartları kendiliğinden kalkar).
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refreshSummaries();
    });
    const stopReconnect = connectivity.onReconnect(() => {
      reload();
      refreshSummaries();
    });
    return () => {
      subscription.remove();
      stopReconnect();
    };
  }, [reload]);

  // Sihirbazdan veya yönetim ekranından dönünce bağlantılar ve özetler yeniden okunur.
  useFocusEffect(useCallback(() => reload(), [reload]));

  const summaryOf = (snapshot: FamilySnapshot | 'error' | undefined) => {
    if (snapshot === undefined) return null;
    return snapshot === 'error' ? 'error' : familyDashboard.summarize(snapshot, now);
  };
  const people: FamilyPerson[] | null =
    links?.map((link) => ({ link, summary: summaryOf(snapshots[link.personId]) })) ?? null;

  return { people, error: care.error, lastUpdated: oldestOf(Object.values(snapshots)) };
}
