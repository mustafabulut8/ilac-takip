import {
  defaultReminderSettings,
  doseAlertOf,
  notificationSoundOf,
  type ReminderSettings,
} from '../reminder-settings';

const settings = (overrides: Partial<ReminderSettings> = {}): ReminderSettings => ({
  alert: 'voice',
  language: 'tr',
  speakWhenOpen: true,
  secondReminder: true,
  ...overrides,
});

describe('Hatırlatma ayarları (ADR-044)', () => {
  it('varsayılan: Sade modda sesli uyarı, Standart ve diğerlerinde normal bildirim sesi', () => {
    expect(defaultReminderSettings('sade')).toEqual({
      alert: 'voice',
      language: 'tr',
      speakWhenOpen: true,
      secondReminder: true,
    });
    for (const role of ['standart', 'aile', null] as const) {
      expect(defaultReminderSettings(role)).toEqual({
        alert: 'sound',
        language: 'tr',
        speakWhenOpen: false,
        secondReminder: true,
      });
    }
  });

  it('dozun etkin uyarısı: genel kapalıysa hiçbiri; ilaç ayarı genel ayarı daraltır', () => {
    expect(doseAlertOf(settings({ alert: 'off' }), 'general')).toBe('off');
    expect(doseAlertOf(settings({ alert: 'off' }), 'silent')).toBe('off');
    expect(doseAlertOf(settings({ alert: 'voice' }), 'off')).toBe('off');
    expect(doseAlertOf(settings({ alert: 'voice' }), 'silent')).toBe('silent');
    expect(doseAlertOf(settings({ alert: 'sound' }), 'general')).toBe('sound');
    expect(doseAlertOf(settings({ alert: 'silent' }), 'general')).toBe('silent');
    // Eski kayıtta ilaç ayarı yoksa genel ayar geçerlidir.
    expect(doseAlertOf(settings({ alert: 'voice' }), undefined)).toBe('voice');
  });

  it('bildirimin sesi: sesli uyarıda seçilen dil, normalde telefonun sesi, sessizde ses yok', () => {
    expect(notificationSoundOf('voice', 'en')).toBe('en');
    expect(notificationSoundOf('voice', 'tr')).toBe('tr');
    expect(notificationSoundOf('sound', 'en')).toBe('default');
    expect(notificationSoundOf('silent', 'tr')).toBe('silent');
  });
});
