import { defaultReminderSettings, type ReminderSettings } from '@/models';
import { makeMedication, MemoryKeyValueStore } from '@/test-utils/fakes';

import { ReminderSettingsStore } from '../local/ReminderSettingsStore';
import { ReminderSettingsService } from '../ReminderSettingsService';

const STANDART = defaultReminderSettings('standart');

function setup() {
  const memory = new MemoryKeyValueStore();
  const reminders = {
    sync: jest.fn().mockResolvedValue(undefined),
    preview: jest.fn().mockResolvedValue(undefined),
  };
  const store = new ReminderSettingsStore(memory, async () => STANDART);
  const service = new ReminderSettingsService(store, reminders);
  return { memory, reminders, service };
}

const with_ = (patch: Partial<ReminderSettings>): ReminderSettings => ({ ...STANDART, ...patch });

describe('ReminderSettingsService (Ayarlar > Bildirimler)', () => {
  it('ikinci hatırlatma kapatılınca ayar kaydedilir ve hatırlatmalar yeniden kurulur', async () => {
    const { reminders, service } = setup();
    const medications = [makeMedication()];
    expect(await service.load()).toEqual(STANDART);

    await service.update(with_({ secondReminder: false }), medications);

    expect(await service.load()).toEqual(with_({ secondReminder: false }));
    expect(reminders.sync).toHaveBeenCalledWith(medications, { rescheduleAll: false });
  });

  it('ayar yazılamazsa hata fırlatır ve hatırlatmalara dokunmaz', async () => {
    const { memory, reminders, service } = setup();
    memory.failWrites = true;
    await expect(service.update(with_({ secondReminder: false }), [])).rejects.toThrow();
    expect(reminders.sync).not.toHaveBeenCalled();
  });

  it('hatırlatmalar kurulamasa da ayar kaydedilmiş kalır', async () => {
    const { reminders, service } = setup();
    reminders.sync.mockRejectedValue(new Error('izin yok'));
    await service.update(with_({ secondReminder: false }), []);
    expect(await service.load()).toEqual(with_({ secondReminder: false }));
  });

  it('uyarı türü veya dil değişince kurulu hatırlatmaların hepsi yeni sesle yeniden kurulur', async () => {
    const medications = [makeMedication()];
    for (const patch of [{ alert: 'voice' }, { alert: 'silent' }, { language: 'en' }] as const) {
      const { reminders, service } = setup();
      await service.update(with_(patch), medications);
      expect(reminders.sync).toHaveBeenCalledWith(medications, { rescheduleAll: true });
    }
    // Açıkken okuma bildirimin sesini değiştirmez.
    const { reminders, service } = setup();
    await service.update(with_({ speakWhenOpen: true }), medications);
    expect(reminders.sync).toHaveBeenCalledWith(medications, { rescheduleAll: false });
  });
});
