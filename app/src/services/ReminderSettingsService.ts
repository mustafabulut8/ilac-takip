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

  /** Kaydedilemezse hata fırlatır; hatırlatmalar kurulamazsa ayar yine geçerlidir. */
  async update(settings: ReminderSettings, medications: Medication[]) {
    await this.store.save(settings);
    try {
      await this.reminders.sync(medications);
    } catch (error) {
      logger.warn('Ayar değişti ama hatırlatmalar yeniden kurulamadı:', error);
    }
  }
}
