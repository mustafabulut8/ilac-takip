// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/reminder-settings.ts
import type { UserRole } from './profile.ts';

/**
 * İlaç vaktinde nasıl uyarılır (Ayarlar > Bildirimler, ADR-045): sesli uyarı (telefon
 * "İlaç vakti" der), normal bildirim sesi, sessiz (yalnızca mesaj) ya da hiç.
 */
export type ReminderAlert = 'voice' | 'sound' | 'silent' | 'off';
export const REMINDER_ALERTS = ['voice', 'sound', 'silent', 'off'] as const;

/** Sesli uyarının ve uygulama açıkken okumanın dili. */
export type SpeechLanguage = 'tr' | 'en';
export const SPEECH_LANGUAGES = ['tr', 'en'] as const;

/** Telefondaki hatırlatma ayarları (kullanıcıya özel). */
export type ReminderSettings = {
  alert: ReminderAlert;
  language: SpeechLanguage;
  /** Uygulama açıkken gelen dozda ilacın adı ve dozu okunur (ADR-039). */
  speakWhenOpen: boolean;
  /** Doz 30 dakika içinde onaylanmazsa bir kez daha hatırlat (ADR-031). */
  secondReminder: boolean;
};

/** Varsayılan: Sade modda sesli uyarı ve okuma, diğerlerinde normal bildirim sesi. */
export function defaultReminderSettings(role: UserRole | null | undefined): ReminderSettings {
  const simple = role === 'sade';
  return {
    alert: simple ? 'voice' : 'sound',
    language: 'tr',
    speakWhenOpen: simple,
    secondReminder: true,
  };
}

/** İlaç başına ayar: genel ayar, sessiz ya da hatırlatma yok. */
export type MedicationReminder = 'general' | 'silent' | 'off';
export const MEDICATION_REMINDERS = ['general', 'silent', 'off'] as const;

/**
 * Bir ilacın dozunda geçerli uyarı. Genel ayar kapalıysa hiçbiri gelmez; ilaç ayarı genel
 * ayarı yalnızca daraltır (sessize alır ya da kapatır).
 */
export function doseAlertOf(
  settings: Pick<ReminderSettings, 'alert'>,
  reminder: MedicationReminder | undefined,
): ReminderAlert {
  if (settings.alert === 'off' || reminder === 'off') return 'off';
  if (reminder === 'silent') return 'silent';
  return settings.alert;
}

/**
 * Bildirimde çalan ses: Türkçe "İlaç vakti", İngilizce "Medicine time", telefonun sesi ya
 * da ses yok. Android'de her birinin ayrı kanalı vardır.
 */
export type NotificationSound = SpeechLanguage | 'default' | 'silent';

export function notificationSoundOf(
  alert: Exclude<ReminderAlert, 'off'>,
  language: SpeechLanguage,
): NotificationSound {
  if (alert === 'voice') return language;
  return alert === 'sound' ? 'default' : 'silent';
}

/**
 * Uygulamaya gömülü ses dosyaları (`assets/sounds/`, expo-notifications eklentisi). Android
 * kaynak adı kuralı yüzünden adlarda yalnızca küçük harf, rakam ve alt çizgi kullanılır.
 */
export const NOTIFICATION_SOUND_FILES: Record<SpeechLanguage, string> = {
  tr: 'ilac_vakti_tr.wav',
  en: 'medicine_time_en.wav',
};

/** Sesin dosyası; telefonun sesinde ve sessizde `null`. */
export function soundFileOf(sound: NotificationSound): string | null {
  return sound === 'tr' || sound === 'en' ? NOTIFICATION_SOUND_FILES[sound] : null;
}
