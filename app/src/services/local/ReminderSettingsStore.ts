import { z } from 'zod';

import { DEFAULT_REMINDER_SETTINGS, type ReminderSettings } from '@/models';
import { safeJsonParse } from '@/utils/json';
import { logger } from '@/utils/logger';

import type { KeyValueStore } from './LocalDeviceStore';

/** Kullanıcıya özel anahtar (ADR-027 öneki `UserScopedStore`'dan gelir). */
const KEY = 'reminderSettings';

const schema = z.object({
  secondReminder: z.boolean().catch(DEFAULT_REMINDER_SETTINGS.secondReminder),
});

/** Hatırlatma ayarları telefonda; okunamazsa varsayılan (ikinci hatırlatma açık). */
export class ReminderSettingsStore {
  private readonly store: KeyValueStore;

  constructor(store: KeyValueStore) {
    this.store = store;
  }

  async load(): Promise<ReminderSettings> {
    try {
      const text = await this.store.getItem(KEY);
      if (text === null) return DEFAULT_REMINDER_SETTINGS;
      const parsed = safeJsonParse(text);
      const result = schema.safeParse(parsed.ok ? parsed.value : null);
      if (result.success) return result.data;
      logger.warn('Hatırlatma ayarları okunamadı; varsayılan kullanıldı.');
    } catch (error) {
      logger.warn('Hatırlatma ayarları okunamadı; varsayılan kullanıldı.', error);
    }
    return DEFAULT_REMINDER_SETTINGS;
  }

  save(settings: ReminderSettings) {
    return this.store.setItem(KEY, JSON.stringify(settings));
  }
}
