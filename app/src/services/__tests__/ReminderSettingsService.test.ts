import { makeMedication, MemoryKeyValueStore } from '@/test-utils/fakes';

import { ReminderSettingsStore } from '../local/ReminderSettingsStore';
import { ReminderSettingsService } from '../ReminderSettingsService';

function setup() {
  const memory = new MemoryKeyValueStore();
  const reminders = { sync: jest.fn().mockResolvedValue(undefined) };
  const service = new ReminderSettingsService(new ReminderSettingsStore(memory), reminders);
  return { memory, reminders, service };
}

describe('ReminderSettingsService (Ayarlar > Bildirimler)', () => {
  it('ikinci hatırlatma kapatılınca ayar kaydedilir ve hatırlatmalar yeniden kurulur', async () => {
    const { reminders, service } = setup();
    const medications = [makeMedication()];
    expect(await service.load()).toEqual({ secondReminder: true });

    await service.update({ secondReminder: false }, medications);

    expect(await service.load()).toEqual({ secondReminder: false });
    expect(reminders.sync).toHaveBeenCalledWith(medications);
  });

  it('ayar yazılamazsa hata fırlatır ve hatırlatmalara dokunmaz', async () => {
    const { memory, reminders, service } = setup();
    memory.failWrites = true;
    await expect(service.update({ secondReminder: false }, [])).rejects.toThrow();
    expect(reminders.sync).not.toHaveBeenCalled();
  });

  it('hatırlatmalar kurulamasa da ayar kaydedilmiş kalır', async () => {
    const { reminders, service } = setup();
    reminders.sync.mockRejectedValue(new Error('izin yok'));
    await service.update({ secondReminder: false }, []);
    expect(await service.load()).toEqual({ secondReminder: false });
  });
});
