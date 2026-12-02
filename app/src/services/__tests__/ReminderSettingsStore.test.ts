import { MemoryKeyValueStore } from '@/test-utils/fakes';

import { ReminderSettingsStore } from '../local/ReminderSettingsStore';

describe('ReminderSettingsStore', () => {
  it('ilk açılışta ikinci hatırlatma açıktır; kaydedilen ayar okunur', async () => {
    const store = new ReminderSettingsStore(new MemoryKeyValueStore());
    expect(await store.load()).toEqual({ secondReminder: true });
    await store.save({ secondReminder: false });
    expect(await store.load()).toEqual({ secondReminder: false });
  });

  it('bozuk veri veya okuma hatasında varsayılana döner', async () => {
    const memory = new MemoryKeyValueStore({ reminderSettings: '{bozuk' });
    expect(await new ReminderSettingsStore(memory).load()).toEqual({ secondReminder: true });
    memory.data.set('reminderSettings', JSON.stringify({ secondReminder: 'evet' }));
    expect(await new ReminderSettingsStore(memory).load()).toEqual({ secondReminder: true });
    memory.failReads = true;
    expect(await new ReminderSettingsStore(memory).load()).toEqual({ secondReminder: true });
  });
});
