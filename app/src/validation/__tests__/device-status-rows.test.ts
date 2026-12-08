import { parseDeviceStatusRow } from '../device-status-rows';

describe('telefon durumu satırı (device_status, aile tarafı)', () => {
  it('hatırlatma kapsamı ve genel uyarı ayarı okunur (ADR-045)', () => {
    expect(
      parseDeviceStatusRow({ reminders_until: '2026-12-10T08:00:00+00:00', reminder_mode: 'off' }),
    ).toEqual({ remindersUntil: '2026-12-10T08:00:00+00:00', reminderAlert: 'off' });
  });

  it('satır yoksa ya da eski uygulama ayarı yazmadıysa ikisi de boş', () => {
    expect(parseDeviceStatusRow(null)).toEqual({ remindersUntil: null, reminderAlert: null });
    expect(parseDeviceStatusRow({ reminders_until: null, reminder_mode: null })).toEqual({
      remindersUntil: null,
      reminderAlert: null,
    });
  });

  it('bilinmeyen değerler boş sayılır; hata fırlatılmaz', () => {
    expect(parseDeviceStatusRow({ reminders_until: 5, reminder_mode: 'yuksek' })).toEqual({
      remindersUntil: null,
      reminderAlert: null,
    });
  });
});
