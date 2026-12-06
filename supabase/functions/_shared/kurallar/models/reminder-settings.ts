// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/reminder-settings.ts
/**
 * Doz hatırlatmasında çalan ses (ADR-039): Türkçe "İlaç vakti", İngilizce "Medicine time"
 * ya da telefonun standart sesi.
 */
export type NotificationSound = 'tr' | 'en' | 'default';

/** Uygulama açıkken ilacın okunduğu dil; standart seste okunmaz. */
export type SpeechLanguage = Exclude<NotificationSound, 'default'>;

/** Telefondaki hatırlatma ayarları (Ayarlar > Bildirimler). */
export type ReminderSettings = {
  /** Doz 30 dakika içinde onaylanmazsa bir kez daha hatırlat (ADR-031). */
  secondReminder: boolean;
  sound: NotificationSound;
};

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = { secondReminder: true, sound: 'tr' };

/**
 * Uygulamaya gömülü ses dosyaları (`assets/sounds/`, expo-notifications eklentisi). Android
 * kaynak adı kuralı yüzünden adlarda yalnızca küçük harf, rakam ve alt çizgi kullanılır.
 */
export const NOTIFICATION_SOUND_FILES: Record<SpeechLanguage, string> = {
  tr: 'ilac_vakti_tr.wav',
  en: 'medicine_time_en.wav',
};

/** Sesin dosyası; standart seste `null`. */
export function soundFileOf(sound: NotificationSound): string | null {
  return sound === 'default' ? null : NOTIFICATION_SOUND_FILES[sound];
}
