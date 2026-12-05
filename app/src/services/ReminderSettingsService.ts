import type { Medication, ReminderSettings } from '@/models';
import { logger } from '@/utils/logger';

import type { ReminderSettingsStore } from './local/ReminderSettingsStore';
import type { ReminderScheduler } from './ports';

/**
 * Ayarlar > Bildirimler (ADR-031): ayar telefonda kullanıcıya özel saklanır; değişince
 * hatırlatmalar yeni ayarla yeniden kurulur.
 */
export class ReminderSettingsService {
  private readonly store: ReminderSettingsStore;
  private readonly reminders: Pick<ReminderScheduler, 'sync'>;

  constructor(store: ReminderSettingsStore, reminders: Pick<ReminderScheduler, 'sync'>) {
    this.store = store;
    this.reminders = reminders;
  }

  load() {
    return this.store.load();
  }

  /**
   * Kaydedilemezse hata fırlatır; hatırlatmalar kurulamazsa ayar yine geçerlidir. Ses
   * değiştiyse kurulu hatırlatmalar da yeni sesle yeniden kurulur (ADR-039).
   */
  async update(settings: ReminderSettings, medications: Medication[]) {
    const previous = await this.store.load();
    await this.store.save(settings);
    try {
      await this.reminders.sync(medications, { rescheduleAll: previous.sound !== settings.sound });
    } catch (error) {
      logger.warn('Ayar değişti ama hatırlatmalar yeniden kurulamadı:', error);
    }
  }
}
