import type { NotificationSound } from '@/models';
import { makeMedication } from '@/test-utils/fakes';
import { logger } from '@/utils/logger';

import { DoseAnnouncer } from '../DoseAnnouncer';

function setup(sound: NotificationSound) {
  const speaker = { speak: jest.fn() };
  const settings = jest.fn().mockResolvedValue({ secondReminder: true, sound });
  return { speaker, settings, announcer: new DoseAnnouncer(speaker, settings) };
}

const parol = makeMedication({ id: 'ilac1', name: 'Parol', dose: '1 tablet', mealTiming: 'full' });
const target = { medicationId: 'ilac1', time: '08:00' };

describe('DoseAnnouncer (uygulama açıkken sesli okuma, ADR-039)', () => {
  it('seçilen dilde ilacın adını, dozunu ve aç/tok bilgisini okur', async () => {
    const tr = setup('tr');
    await tr.announcer.announce(target, [parol]);
    expect(tr.speaker.speak).toHaveBeenCalledWith(
      'İlaç vakti. Parol, 1 tablet. Tok karnına alın.',
      'tr',
    );

    const en = setup('en');
    await en.announcer.announce(target, [parol]);
    expect(en.speaker.speak).toHaveBeenCalledWith(
      'Medicine time. Parol, 1 tablet. Take with food.',
      'en',
    );
  });

  it('standart ses seçiliyse okumaz', async () => {
    const { announcer, speaker } = setup('default');
    await announcer.announce(target, [parol]);
    expect(speaker.speak).not.toHaveBeenCalled();
  });

  it('ilaç bulunamazsa okumaz; ayar okunamaz veya konuşma başarısız olursa hata fırlatmaz', async () => {
    const warn = jest.spyOn(logger, 'warn').mockImplementation(() => {});
    const missing = setup('tr');
    await missing.announcer.announce({ medicationId: 'yok', time: '08:00' }, [parol]);
    expect(missing.speaker.speak).not.toHaveBeenCalled();

    const broken = setup('tr');
    broken.settings.mockRejectedValue(new Error('disk'));
    await expect(broken.announcer.announce(target, [parol])).resolves.toBeUndefined();

    const mute = setup('tr');
    mute.speaker.speak.mockImplementation(() => {
      throw new Error('ses yok');
    });
    await expect(mute.announcer.announce(target, [parol])).resolves.toBeUndefined();
    expect(warn).toHaveBeenCalledTimes(2);
    warn.mockRestore();
  });
});
