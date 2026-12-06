import { MemoryKeyValueStore } from '@/test-utils/fakes';

import { ReminderSettingsStore } from '../local/ReminderSettingsStore';

describe('ReminderSettingsStore', () => {
  it('ilk açılışta ikinci hatırlatma açık, bildirim sesi Türkçedir; kaydedilen ayar okunur', async () => {
    const store = new ReminderSettingsStore(new MemoryKeyValueStore());
    expect(await store.load()).toEqual({ secondReminder: true, sound: 'tr' });
    await store.save({ secondReminder: false, sound: 'en' });
    expect(await store.load()).toEqual({ secondReminder: false, sound: 'en' });
  });

  it('bozuk veri veya okuma hatasında varsayılana döner', async () => {
    const memory = new MemoryKeyValueStore({ reminderSettings: '{bozuk' });
    expect(await new ReminderSettingsStore(memory).load()).toEqual({
      secondReminder: true,
      sound: 'tr',
    });
    memory.data.set('reminderSettings', JSON.stringify({ secondReminder: 'evet' }));
    expect(await new ReminderSettingsStore(memory).load()).toEqual({
      secondReminder: true,
      sound: 'tr',
    });
    memory.failReads = true;
    expect(await new ReminderSettingsStore(memory).load()).toEqual({
      secondReminder: true,
      sound: 'tr',
    });
  });

  it('ses ayarı olmayan eski kayıtta veya bilinmeyen seste Türkçe ses kullanılır (ADR-039)', async () => {
    const memory = new MemoryKeyValueStore({
      reminderSettings: JSON.stringify({ secondReminder: false }),
    });
    expect(await new ReminderSettingsStore(memory).load()).toEqual({
      secondReminder: false,
      sound: 'tr',
    });
    memory.data.set('reminderSettings', JSON.stringify({ secondReminder: true, sound: 'fr' }));
    expect(await new ReminderSettingsStore(memory).load()).toEqual({
      secondReminder: true,
      sound: 'tr',
    });
  });
});
