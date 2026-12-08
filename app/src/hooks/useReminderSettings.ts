import { useEffect, useState } from 'react';

import { userMessageOf } from '@/errors';
import {
  defaultReminderSettings,
  type ReminderAlert,
  type ReminderSettings,
  type SpeechLanguage,
} from '@/models';
import { reminderSettings } from '@/services';
import { logger } from '@/utils/logger';

import { useAuth } from './useAuth';
import { useMedications } from './useMedications';

/**
 * Ayarlar > Bildirimler (ADR-045): uyarı türü, sesli uyarının dili, açıkken okuma ve ikinci
 * hatırlatma; "Dinle" örneği. Değişince hatırlatmalar yeniden kurulur.
 */
export function useReminderSettings() {
  const { medications } = useMedications();
  const { profile } = useAuth();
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

  const current = () => settings ?? defaultReminderSettings(profile?.role);

  const change = async (patch: Partial<ReminderSettings>) => {
    const next = { ...current(), ...patch };
    setError(null);
    try {
      await reminderSettings.update(next, medications);
      setSettings(next);
    } catch (caught) {
      logger.warn('Hatırlatma ayarı kaydedilemedi:', caught);
      setError(userMessageOf(caught, 'Ayar kaydedilemedi. Lütfen tekrar deneyin.'));
    }
  };

  const preview = async (alert: Exclude<ReminderAlert, 'off' | 'silent'>) => {
    setError(null);
    try {
      await reminderSettings.preview(alert, current().language);
    } catch (caught) {
      logger.warn('Örnek bildirim çalınamadı:', caught);
      setError(userMessageOf(caught, 'Örnek çalınamadı. Lütfen tekrar deneyin.'));
    }
  };

  return {
    settings,
    setAlert: (alert: ReminderAlert) => change({ alert }),
    setLanguage: (language: SpeechLanguage) => change({ language }),
    setSpeakWhenOpen: (speakWhenOpen: boolean) => change({ speakWhenOpen }),
    setSecondReminder: (secondReminder: boolean) => change({ secondReminder }),
    preview,
    error,
  };
}
