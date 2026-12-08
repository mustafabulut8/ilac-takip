import { makeMedication } from '@/test-utils/fakes';

import { initialsOf, missedAlertOf, reminderOffWarningOf, reminderWarningOf } from '../family';

const NOW = new Date(2026, 10, 27, 9, 45);

describe('missedAlertOf (kırmızı uyarı kartı)', () => {
  const dose = {
    medication: makeMedication({ name: 'Metformin', dose: '1000 mg' }),
    date: '2026-11-27',
    time: '09:00',
    status: 'kacirildi' as const,
  };

  it('yakınlıkla, saatle ve geçen süreyle yazar', () => {
    expect(missedAlertOf(dose, 'Annem', NOW)).toEqual({
      title: 'Annem 09:00 dozunu almadı',
      detail: 'Metformin 1000 mg · 45 dakika geçti',
    });
  });

  it('bir saati geçince saat olarak yazar', () => {
    expect(missedAlertOf(dose, 'Babam', new Date(2026, 10, 27, 11, 30)).detail).toBe(
      'Metformin 1000 mg · 2 saat geçti',
    );
  });
});

describe('initialsOf', () => {
  it('ad ve soyadın baş harfleri, Türkçe büyük harfle', () => {
    expect(initialsOf('fatma bulut')).toBe('FB');
    expect(initialsOf('İsmail')).toBe('İ');
    expect(initialsOf('  ')).toBe('');
  });
});

describe('reminderWarningOf (reminders_until)', () => {
  const now = new Date('2026-11-27T10:00:00.000Z');

  it('48 saatten az kaldıysa uyarır', () => {
    expect(reminderWarningOf('2026-11-29T09:00:00.000Z', 'Annem', now)).toBe(
      'Annem telefonundaki hatırlatmalar yakında bitiyor. Uygulamayı açması yeterli; yenileri kurulur.',
    );
  });

  it('48 saat ve fazlası kaldıysa ya da boşsa (tekrarlanan hatırlatmalar) uyarı yok', () => {
    expect(reminderWarningOf('2026-11-29T10:00:00.000Z', 'Annem', now)).toBeNull();
    expect(reminderWarningOf(null, 'Annem', now)).toBeNull();
    expect(reminderWarningOf('bozuk', 'Annem', now)).toBeNull();
  });

  it('süresi geçtiyse de uyarır', () => {
    expect(reminderWarningOf('2026-11-26T10:00:00.000Z', 'Babam', now)).toMatch(/^Babam/);
  });
});

describe('reminderOffWarningOf (hatırlatmalar kapalı, ADR-045)', () => {
  const aspirin = makeMedication({ id: 'a', name: 'Aspirin' });
  const parol = makeMedication({ id: 'p', name: 'Parol' });

  it('genel ayar kapalıysa aileye söyler; kaçırılan doz bildirimi sürer', () => {
    expect(reminderOffWarningOf('off', [aspirin], 'Fatma Bulut')).toBe(
      'Fatma Bulut ilaç hatırlatmalarını kapattı. Kaçırılan dozları size yine bildiririz.',
    );
  });

  it('yalnızca bazı ilaçlarda kapalıysa ilaçların adını yazar', () => {
    expect(
      reminderOffWarningOf('voice', [{ ...aspirin, reminder: 'off' }, parol], 'Ali Bulut'),
    ).toBe('Ali Bulut şu ilaçların hatırlatmasını kapattı: Aspirin.');
    expect(
      reminderOffWarningOf(
        null,
        [
          { ...aspirin, reminder: 'off' },
          { ...parol, reminder: 'off' },
        ],
        'Ali Bulut',
      ),
    ).toBe('Ali Bulut şu ilaçların hatırlatmasını kapattı: Aspirin, Parol.');
  });

  it('sessiz ya da açıksa veya bilinmiyorsa uyarı yok', () => {
    expect(
      reminderOffWarningOf('silent', [{ ...aspirin, reminder: 'silent' }], 'Fatma Bulut'),
    ).toBeNull();
    expect(reminderOffWarningOf(null, [aspirin], 'Fatma Bulut')).toBeNull();
  });
});
