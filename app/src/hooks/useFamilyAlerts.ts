import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { AppState } from 'react-native';

import type { FamilyAlertNotice } from '@/models';
import { familyAlerts, subscribeToFamilyAlerts } from '@/services';
import { logger } from '@/utils/logger';

import { useAuth } from './useAuth';

/**
 * Aile Paneli "Son uyarılar" (ADR-034): sunucu görevinin bu aile üyesine düşürdüğü,
 * görülmemiş son 24 saatin uyarıları. Yeni uyarı gelince (Realtime), uygulama öne gelince
 * ve ekrana dönülünce yeniden okunur. Okunamazsa panelin kendi hesabı yine görünür.
 */
export function useFamilyAlerts() {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [alerts, setAlerts] = useState<FamilyAlertNotice[]>([]);
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((current) => current + 1), []);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    familyAlerts
      .recent()
      .then((next) => active && setAlerts(next))
      .catch((error) => logger.warn('Aile uyarıları okunamadı:', error));
    return () => {
      active = false;
    };
  }, [userId, version]);

  useEffect(
    () => (userId ? subscribeToFamilyAlerts(userId, refresh) : undefined),
    [userId, refresh],
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => subscription.remove();
  }, [refresh]);

  useFocusEffect(refresh);

  /** "Gördüm": uyarı hemen kalkar; yazılamazsa liste yeniden okunur. */
  const markSeen = (deliveryId: string) => {
    setAlerts((current) => current.filter((alert) => alert.deliveryId !== deliveryId));
    familyAlerts.markSeen(deliveryId).catch((error) => {
      logger.warn('Uyarı gördü olarak işaretlenemedi:', error);
      refresh();
    });
  };

  return { alerts, markSeen };
}
