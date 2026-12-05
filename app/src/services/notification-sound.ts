import { soundFileOf, type NotificationSound } from '@/models';

import { ReminderPlanner, type ReminderContent } from './ReminderPlanner';

/**
 * Android 8+ sesi bildirimden değil kanaldan alır ve kanalın sesi sonradan değiştirilemez;
 * bu yüzden her ses için ayrı kanal (ADR-039). Standart kanal eski kimliğini korur.
 */
export const SOUND_CHANNELS: Record<NotificationSound, { id: string; name: string }> = {
  default: { id: ReminderPlanner.CHANNEL_ID, name: 'İlaç hatırlatmaları' },
  tr: { id: `${ReminderPlanner.CHANNEL_ID}-tr`, name: 'İlaç hatırlatmaları (Türkçe ses)' },
  en: { id: `${ReminderPlanner.CHANNEL_ID}-en`, name: 'İlaç hatırlatmaları (English voice)' },
};

/**
 * Bildirimin çalacağı ses: doz hatırlatması seçilen dosyayı, "Tekrar almayın" ve standart
 * ses telefonun sesini (`true`). Kanal da buna göre seçilir.
 */
export function reminderSoundOf({ kind }: Pick<ReminderContent, 'kind'>, sound: NotificationSound) {
  const effective: NotificationSound = kind === 'dose' ? sound : 'default';
  return { sound: soundFileOf(effective) ?? true, channelId: SOUND_CHANNELS[effective].id };
}
