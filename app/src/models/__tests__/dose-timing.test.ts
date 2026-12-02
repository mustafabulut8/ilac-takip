import { doseTimingOf, isLateOverTwoHours, timingLabelOf } from '../dose-timing';

const SCHEDULED = new Date(2026, 10, 16, 8, 0);
const at = (minutes: number, seconds = 0) =>
  new Date(SCHEDULED.getTime() + minutes * 60_000 + seconds * 1000);

describe('doz zamanlaması (ADR-030)', () => {
  it.each([
    ['tam 30 dk önce', at(-30), 'zamaninda'],
    ['tam saatinde', at(0), 'zamaninda'],
    ['tam 30 dk sonra', at(30), 'zamaninda'],
    ['30 dk 1 sn önce', at(-30, -1), 'erken'],
    ['tam 2 saat önce', at(-120), 'erken'],
    ['2 saat 1 sn önce', at(-120, -1), 'cok-erken'],
    ['30 dk 1 sn sonra', at(30, 1), 'gec'],
    ['5 saat sonra', at(300), 'gec'],
  ])('%s → %s', (_, takenAt, expected) => {
    expect(doseTimingOf(SCHEDULED, takenAt).kind).toBe(expected);
  });

  it('farkı verir (önce eksi, sonra artı)', () => {
    expect(doseTimingOf(SCHEDULED, at(-70)).offsetMs).toBe(-70 * 60_000);
    expect(doseTimingOf(SCHEDULED, at(45, 30)).offsetMs).toBe(45.5 * 60_000);
  });

  it('2 saatten fazla geç olanı ayırır (e-posta için); tam 2 saat değil', () => {
    expect(isLateOverTwoHours(doseTimingOf(SCHEDULED, at(120)))).toBe(false);
    expect(isLateOverTwoHours(doseTimingOf(SCHEDULED, at(120, 1)))).toBe(true);
    expect(isLateOverTwoHours(doseTimingOf(SCHEDULED, at(-300)))).toBe(false);
  });

  it('etiket: erken ve geç dozda süreyle; zamanında dozda yok', () => {
    expect(timingLabelOf(doseTimingOf(SCHEDULED, at(-70)))).toBe(
      'Erken alındı · 1 saat 10 dakika önce',
    );
    expect(timingLabelOf(doseTimingOf(SCHEDULED, at(-180)))).toBe('Çok erken alındı · 3 saat önce');
    expect(timingLabelOf(doseTimingOf(SCHEDULED, at(45)))).toBe('Geç alındı · 45 dakika sonra');
    expect(timingLabelOf(doseTimingOf(SCHEDULED, at(10)))).toBeNull();
  });
});
