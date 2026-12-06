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
    expect(await service.load()).toEqual({ secondReminder: true, sound: 'tr' });

    await service.update({ secondReminder: false, sound: 'tr' as const }, medications);

    expect(await service.load()).toEqual({ secondReminder: false, sound: 'tr' as const });
    expect(reminders.sync).toHaveBeenCalledWith(medications, { rescheduleAll: false });
  });

  it('ayar yazılamazsa hata fırlatır ve hatırlatmalara dokunmaz', async () => {
    const { memory, reminders, service } = setup();
    memory.failWrites = true;
    await expect(
      service.update({ secondReminder: false, sound: 'tr' as const }, []),
    ).rejects.toThrow();
    expect(reminders.sync).not.toHaveBeenCalled();
  });

  it('hatırlatmalar kurulamasa da ayar kaydedilmiş kalır', async () => {
    const { reminders, service } = setup();
    reminders.sync.mockRejectedValue(new Error('izin yok'));
    await service.update({ secondReminder: false, sound: 'tr' as const }, []);
    expect(await service.load()).toEqual({ secondReminder: false, sound: 'tr' as const });
  });

  it('bildirim sesi değişince kurulu hatırlatmaların hepsi yeni sesle yeniden kurulur', async () => {
    const { reminders, service } = setup();
    const medications = [makeMedication()];
    await service.update({ secondReminder: true, sound: 'en' }, medications);
    expect(await service.load()).toEqual({ secondReminder: true, sound: 'en' });
    expect(reminders.sync).toHaveBeenCalledWith(medications, { rescheduleAll: true });
  });
});
