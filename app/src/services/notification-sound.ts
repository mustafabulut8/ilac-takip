import {
  notificationSoundOf,
  soundFileOf,
  type NotificationSound,
  type SpeechLanguage,
} from '@/models';

import { ReminderPlanner, type DeliveredAlert } from './ReminderPlanner';

/**
 * Android 8+ sesi bildirimden değil kanaldan alır ve kanalın sesi sonradan değiştirilemez;
 * bu yüzden her ses için ayrı kanal (ADR-039), sessiz bildirim için de sessiz kanal
 * (ADR-045). Standart kanal eski kimliğini korur.
 */
const SOUND_CHANNELS: Record<NotificationSound, { id: string; name: string }> = {
  default: { id: ReminderPlanner.CHANNEL_ID, name: 'İlaç hatırlatmaları' },
  tr: { id: `${ReminderPlanner.CHANNEL_ID}-tr`, name: 'İlaç hatırlatmaları (Türkçe ses)' },
  en: { id: `${ReminderPlanner.CHANNEL_ID}-en`, name: 'İlaç hatırlatmaları (English voice)' },
  silent: { id: `${ReminderPlanner.CHANNEL_ID}-sessiz`, name: 'İlaç hatırlatmaları (sessiz)' },
};

/**
 * Bildirimin çalacağı ses ve Android kanalı. Sesli uyarı seçilen dilin dosyasını, normal
 * ses telefonun sesini (`true`), sessiz hiçbir sesi (`false`) çalar.
 */
export function reminderSoundOf(alert: DeliveredAlert, language: SpeechLanguage) {
  const sound = notificationSoundOf(alert, language);
  return {
    sound: soundFileOf(sound) ?? sound === 'default',
    channelId: SOUND_CHANNELS[sound].id,
  };
}

/**
 * Android kanalları: telefonun sesi (ses alanı yok), iki dilin dosyası ve sessiz (`null`).
 */
export function channelSpecs() {
  return (['default', 'tr', 'en', 'silent'] as const).map((sound) => ({
    ...SOUND_CHANNELS[sound],
    sound: sound === 'silent' ? null : (soundFileOf(sound) ?? undefined),
    silent: sound === 'silent',
  }));
}
