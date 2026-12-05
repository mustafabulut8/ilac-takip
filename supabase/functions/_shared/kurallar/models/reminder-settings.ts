// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/reminder-settings.ts
/** Telefondaki hatırlatma ayarları (Ayarlar > Bildirimler). */
export type ReminderSettings = {
  /** Doz 30 dakika içinde onaylanmazsa bir kez daha hatırlat (ADR-031). */
  secondReminder: boolean;
};

export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = { secondReminder: true };
