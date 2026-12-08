import { z } from 'zod';

// Toplama dosyası (@/models) yerine tanım dosyası: yükleme sırasından bağımsız (v0.6.1).
import {
  REMINDER_ALERTS,
  SPEECH_LANGUAGES,
  type ReminderSettings,
} from '@/models/reminder-settings';
import { isRecord, safeJsonParse } from '@/utils/json';
import { logger } from '@/utils/logger';

import type { KeyValueStore } from './LocalDeviceStore';

/** Kullanıcıya özel anahtar (ADR-027 öneki `UserScopedStore`'dan gelir). */
const KEY = 'reminderSettings';

/**
 * Şemalar ilk kullanımda kurulur: modül yüklenirken başka modülden okunan sabit o anda
 * `undefined` olabilir (döngüsel import, Metro'nun yarım güncellemesi) ve uygulama açılışta
 * çöker (v0.6.1).
 */
let cachedSchemas: ReturnType<typeof buildSchemas> | null = null;

function buildSchemas() {
  const language = z.enum(SPEECH_LANGUAGES).catch('tr');
  const secondReminder = z.boolean().catch(true);
  return {
    /** ADR-045 biçimi. Bozuk alan güvenli değere döner; okuma, sesli uyarıda açık. */
    current: z
      .object({
        alert: z.enum(REMINDER_ALERTS).catch('sound'),
        language,
        speakWhenOpen: z.boolean().optional().catch(undefined),
        secondReminder,
      })
      .transform(({ speakWhenOpen, ...rest }): ReminderSettings => ({
        ...rest,
        speakWhenOpen: speakWhenOpen ?? rest.alert === 'voice',
      })),
    /**
     * ADR-039 biçimi (`sound`): Türkçe/English sesli uyarı ve okumaydı, "Standart ses"
     * telefonun sesiydi. Ses alanı olmayan daha eski kayıtlar Türkçe sesle çalışıyordu.
     */
    legacy: z
      .object({ sound: z.enum(['tr', 'en', 'default']).catch('tr'), secondReminder })
      .transform(({ sound, secondReminder: second }): ReminderSettings =>
        sound === 'default'
          ? { alert: 'sound', language: 'tr', speakWhenOpen: false, secondReminder: second }
          : { alert: 'voice', language: sound, speakWhenOpen: true, secondReminder: second },
      ),
  };
}

function schemas() {
  cachedSchemas ??= buildSchemas();
  return cachedSchemas;
}

/**
 * Hatırlatma ayarları telefonda. Kayıt yoksa (yeni kullanıcı) ya da okunamazsa rolüne göre
 * varsayılan (`defaults`); eski kayıtlar yeni biçime çevrilir, seçim korunur (ADR-045).
 */
export class ReminderSettingsStore {
  private readonly store: KeyValueStore;
  private readonly defaults: () => Promise<ReminderSettings>;

  constructor(store: KeyValueStore, defaults: () => Promise<ReminderSettings>) {
    this.store = store;
    this.defaults = defaults;
  }

  async load(): Promise<ReminderSettings> {
    try {
      const text = await this.store.getItem(KEY);
      if (text === null) return await this.defaults();
      const parsed = safeJsonParse(text);
      if (parsed.ok && isRecord(parsed.value)) {
        const { current, legacy } = schemas();
        return ('alert' in parsed.value ? current : legacy).parse(parsed.value);
      }
      logger.warn('Hatırlatma ayarları okunamadı; varsayılan kullanıldı.');
    } catch (error) {
      logger.warn('Hatırlatma ayarları okunamadı; varsayılan kullanıldı.', error);
    }
    return this.defaults();
  }

  save(settings: ReminderSettings) {
    return this.store.setItem(KEY, JSON.stringify(settings));
  }
}
