import type { Medication, ReminderSettings, SpeechLanguage } from '@/models';
import { logger } from '@/utils/logger';

import type { ReminderSettingsStore } from './local/ReminderSettingsStore';
import type { ReminderScheduler } from './ports';
import type { DeliveredAlert } from './ReminderPlanner';

/** Ayar ekranının bildirim tarafı: planı kurar, "Dinle" örneğini çalar. */
type SettingsReminders = Pick<ReminderScheduler, 'sync'> & {
  preview(alert: DeliveredAlert, language: SpeechLanguage): Promise<void>;
};

/**
 * Ayarlar > Bildirimler (ADR-031): ayar telefonda kullanıcıya özel saklanır; değişince
 * hatırlatmalar yeni ayarla yeniden kurulur.
 */
export class ReminderSettingsService {
  private readonly store: ReminderSettingsStore;
  private readonly reminders: SettingsReminders;

  constructor(store: ReminderSettingsStore, reminders: SettingsReminders) {
    this.store = store;
    this.reminders = reminders;
  }

  load() {
    return this.store.load();
  }

  /**
   * Kaydedilemezse hata fırlatır; hatırlatmalar kurulamazsa ayar yine geçerlidir. Uyarı
   * türü veya dil değiştiyse kurulu hatırlatmalar da yeni sesle yeniden kurulur: kimlik
   * aynı kaldığı için ses başka türlü değişmez (ADR-039, ADR-045).
   */
  async update(settings: ReminderSettings, medications: Medication[]) {
    const previous = await this.store.load();
    await this.store.save(settings);
    const soundChanged =
      previous.alert !== settings.alert || previous.language !== settings.language;
    try {
      await this.reminders.sync(medications, { rescheduleAll: soundChanged });
    } catch (error) {
      logger.warn('Ayar değişti ama hatırlatmalar yeniden kurulamadı:', error);
    }
  }

  /** "Dinle": seçilecek uyarının örnek bildirimi; izin yoksa NotificationError. */
  preview(alert: DeliveredAlert, language: SpeechLanguage) {
    return this.reminders.preview(alert, language);
  }
}
