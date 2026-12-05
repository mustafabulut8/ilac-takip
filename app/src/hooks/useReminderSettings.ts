import { useEffect, useState } from 'react';

import { userMessageOf } from '@/errors';
import { DEFAULT_REMINDER_SETTINGS, type NotificationSound, type ReminderSettings } from '@/models';
import { reminderSettings } from '@/services';
import { logger } from '@/utils/logger';

import { useMedications } from './useMedications';

/**
 * Ayarlar > Bildirimler: "İkinci hatırlatma" ve "Bildirim sesi"; değişince hatırlatmalar
 * yeniden kurulur.
 */
export function useReminderSettings() {
  const { medications } = useMedications();
  const [settings, setSettings] = useState<ReminderSettings | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    reminderSettings
      .load()
      .then((loaded) => active && setSettings(loaded))
      .catch((caught) => logger.warn('Hatırlatma ayarları okunamadı:', caught));
    return () => {
      active = false;
    };
  }, []);

  const change = async (patch: Partial<ReminderSettings>) => {
    const next = { ...(settings ?? DEFAULT_REMINDER_SETTINGS), ...patch };
    setError(null);
    try {
      await reminderSettings.update(next, medications);
      setSettings(next);
    } catch (caught) {
      logger.warn('Hatırlatma ayarı kaydedilemedi:', caught);
      setError(userMessageOf(caught, 'Ayar kaydedilemedi. Lütfen tekrar deneyin.'));
    }
  };

  const setSecondReminder = (secondReminder: boolean) => change({ secondReminder });
  const setSound = (sound: NotificationSound) => change({ sound });

  return { settings, setSecondReminder, setSound, error };
}
