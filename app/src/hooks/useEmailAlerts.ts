import { useEffect, useState } from 'react';

import { userMessageOf } from '@/errors';
import { familyAlerts } from '@/services';
import { logger } from '@/utils/logger';

import { useAuth } from './useAuth';

/** Aile: "E-posta ile haber ver" tercihi (varsayılan açık, ADR-034). */
export function useEmailAlerts() {
  const { session } = useAuth();
  const userId = session?.user.id ?? null;
  const [enabled, setEnabledState] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!userId) return;
    let active = true;
    familyAlerts
      .emailAlerts(userId)
      .then((value) => active && setEnabledState(value))
      .catch((caught) => {
        logger.warn('E-posta tercihi okunamadı:', caught);
        if (active)
          setError(userMessageOf(caught, 'Tercih okunamadı. İnternet bağlantınızı kontrol edin.'));
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const setEnabled = async (value: boolean) => {
    if (!userId) return;
    setError(null);
    try {
      await familyAlerts.setEmailAlerts(userId, value);
      setEnabledState(value);
    } catch (caught) {
      logger.warn('E-posta tercihi kaydedilemedi:', caught);
      setError(userMessageOf(caught, 'Ayar kaydedilemedi. Lütfen tekrar deneyin.'));
    }
  };

  return { enabled, setEnabled, error };
}
