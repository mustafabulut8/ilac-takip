import {
  AlertDispatcher,
  EmailChannel,
  PanelChannel,
  type AlertToSend,
  type Recipient,
} from '../AlertDispatcher';

const alert: AlertToSend = {
  id: 'uyari1',
  kind: 'missed',
  medicationName: 'Aspirin',
  scheduledAt: '2026-12-05T05:00:00.000Z',
  takenAt: null,
  patientName: 'Ayşe Yılmaz',
  timeZone: 'Europe/Istanbul',
  lastSyncedAt: '2026-12-05T04:12:00.000Z',
};
const NOW = new Date('2026-12-05T05:31:00.000Z');

function setup(recipient: Partial<Recipient> = {}) {
  const sender = { send: jest.fn().mockResolvedValue(undefined) };
  const dispatcher = new AlertDispatcher([new PanelChannel(), new EmailChannel(sender)]);
  const to: Recipient = {
    caregiverId: 'aile1',
    email: 'aile@ornek.com',
    emailAlerts: true,
    emailsSentToday: 0,
    ...recipient,
  };
  return { sender, dispatcher, to };
}

describe('AlertDispatcher (Strategy: panel ve e-posta kanalları, ADR-034)', () => {
  it('panel her zaman; e-posta hastanın saatiyle yazılır', async () => {
    const { sender, dispatcher, to } = setup();

    expect(await dispatcher.dispatch(alert, to, NOW)).toEqual([
      { alertId: 'uyari1', caregiverId: 'aile1', channel: 'panel', error: null },
      { alertId: 'uyari1', caregiverId: 'aile1', channel: 'email', error: null },
    ]);
    expect(sender.send).toHaveBeenCalledWith({
      to: 'aile@ornek.com',
      subject: 'İlaç hatırlatması: Ayşe Yılmaz',
      text: expect.stringContaining(
        "Ayşe Yılmaz'ın 08:00 Aspirin dozu 08:30'a kadar uygulamada işaretlenmedi. Telefon en son 07:12'de bağlandı.",
      ),
    });
  });

  it('atlanan doz yalnızca panele gider; e-posta açık olsa da gönderilmez', async () => {
    const { sender, dispatcher, to } = setup();
    const skipped: AlertToSend = { ...alert, kind: 'skipped' };
    expect((await dispatcher.dispatch(skipped, to, NOW)).map((item) => item.channel)).toEqual([
      'panel',
    ]);
    expect(sender.send).not.toHaveBeenCalled();
    expect(to.emailsSentToday).toBe(0);
  });

  it('e-posta kapalıysa veya adres yoksa yalnızca panel', async () => {
    for (const recipient of [{ emailAlerts: false }, { email: null }]) {
      const { sender, dispatcher, to } = setup(recipient);
      expect((await dispatcher.dispatch(alert, to, NOW)).map((item) => item.channel)).toEqual([
        'panel',
      ]);
      expect(sender.send).not.toHaveBeenCalled();
    }
  });

  it('günde en fazla 20 e-posta; sayaç aynı çalışmada artar, aşılınca yalnızca panel', async () => {
    const { sender, dispatcher, to } = setup({ emailsSentToday: 19 });
    await dispatcher.dispatch(alert, to, NOW);
    expect(to.emailsSentToday).toBe(20);
    const second = await dispatcher.dispatch({ ...alert, id: 'uyari2' }, to, NOW);
    expect(second.map((item) => item.channel)).toEqual(['panel']);
    expect(sender.send).toHaveBeenCalledTimes(1);
  });

  it('e-posta hatası kaydedilir, panel yine yazılır; sayaç artmaz', async () => {
    const { sender, dispatcher, to } = setup();
    sender.send.mockRejectedValue(new Error('Resend 403: yalnızca hesabın adresine'));
    expect(await dispatcher.dispatch(alert, to, NOW)).toEqual([
      { alertId: 'uyari1', caregiverId: 'aile1', channel: 'panel', error: null },
      {
        alertId: 'uyari1',
        caregiverId: 'aile1',
        channel: 'email',
        error: 'Resend 403: yalnızca hesabın adresine',
      },
    ]);
    expect(to.emailsSentToday).toBe(0);
  });

  it('yalnızca istenen kanallar denenir (yeniden deneme: panel zaten gitti)', async () => {
    const { sender, dispatcher, to } = setup();
    const deliveries = await dispatcher.dispatch(alert, to, NOW, new Set(['email']));
    expect(deliveries.map((item) => item.channel)).toEqual(['email']);
    expect(sender.send).toHaveBeenCalledTimes(1);
  });
});
