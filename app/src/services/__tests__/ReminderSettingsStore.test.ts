import { defaultReminderSettings } from '@/models';
import { MemoryKeyValueStore } from '@/test-utils/fakes';

import { ReminderSettingsStore } from '../local/ReminderSettingsStore';

const SADE = defaultReminderSettings('sade');
const STANDART = defaultReminderSettings('standart');

function storeWith(data: Record<string, string> = {}, defaults = STANDART) {
  const memory = new MemoryKeyValueStore(data);
  return { memory, store: new ReminderSettingsStore(memory, async () => defaults) };
}

describe('ReminderSettingsStore', () => {
  it('kayıt yoksa role göre varsayılan; kaydedilen ayar okunur', async () => {
    expect(await storeWith({}, SADE).store.load()).toEqual(SADE);
    const { store } = storeWith();
    expect(await store.load()).toEqual(STANDART);
    const chosen = {
      alert: 'silent',
      language: 'en',
      speakWhenOpen: false,
      secondReminder: false,
    } as const;
    await store.save(chosen);
    expect(await store.load()).toEqual(chosen);
  });

  it('eski seçim korunur: Türkçe/English → sesli uyarı ve dil, Standart ses → normal ses', async () => {
    const legacy = (value: object) =>
      storeWith({ reminderSettings: JSON.stringify(value) }, SADE).store.load();
    expect(await legacy({ secondReminder: false, sound: 'en' })).toEqual({
      alert: 'voice',
      language: 'en',
      speakWhenOpen: true,
      secondReminder: false,
    });
    expect(await legacy({ secondReminder: true, sound: 'tr' })).toEqual({
      alert: 'voice',
      language: 'tr',
      speakWhenOpen: true,
      secondReminder: true,
    });
    expect(await legacy({ secondReminder: true, sound: 'default' })).toEqual({
      alert: 'sound',
      language: 'tr',
      speakWhenOpen: false,
      secondReminder: true,
    });
    // Ses ayarından önceki kayıtlar Türkçe sesle çalışıyordu (ADR-039).
    expect(await legacy({ secondReminder: false })).toEqual({
      alert: 'voice',
      language: 'tr',
      speakWhenOpen: true,
      secondReminder: false,
    });
  });

  it('bozuk alan güvenli değere döner; bozuk veri veya okuma hatasında varsayılan', async () => {
    const { store, memory } = storeWith({
      reminderSettings: JSON.stringify({
        alert: 'yüksek',
        language: 'de',
        speakWhenOpen: 'evet',
        secondReminder: false,
      }),
    });
    expect(await store.load()).toEqual({
      alert: 'sound',
      language: 'tr',
      speakWhenOpen: false,
      secondReminder: false,
    });
    memory.data.set('reminderSettings', '{bozuk');
    expect(await store.load()).toEqual(STANDART);
    memory.failReads = true;
    expect(await store.load()).toEqual(STANDART);
  });
});
