import { makeMedication } from '@/test-utils/fakes';

import { DoseCalculator } from '../DoseCalculator';

const calculator = new DoseCalculator();
const aspirin = makeMedication({ times: ['08:00', '23:50'] });
const log = (date: string, time: string, takenAt: Date) => ({
  id: `ilac1_${date}_${time}`,
  medicationId: 'ilac1',
  date,
  time,
  takenAt: takenAt.toISOString(),
});

describe('DoseCalculator: alınan dozun zamanlaması', () => {
  it('alınan dozda zamanlama hesaplanır; bekleyen dozda yoktur', () => {
    const now = new Date(2026, 10, 16, 9, 0);
    const [morning, night] = calculator.getTodayDoses(
      [aspirin],
      [log('2026-11-16', '08:00', new Date(2026, 10, 16, 6, 50))],
      now,
    );
    expect(morning?.timing).toEqual({ kind: 'erken', offsetMs: -70 * 60_000 });
    expect(night?.timing).toBeUndefined();
  });

  it('gece yarısını geçen onay dozun kendi gününe göre hesaplanır', () => {
    const now = new Date(2026, 10, 17, 0, 30);
    const night = calculator
      .getDosesOn(
        new Date(2026, 10, 16),
        [aspirin],
        [log('2026-11-16', '23:50', new Date(2026, 10, 17, 0, 10))],
        now,
      )
      .find((dose) => dose.time === '23:50');
    expect(night?.timing).toEqual({ kind: 'zamaninda', offsetMs: 20 * 60_000 });
  });

  it('onay anı okunamazsa zamanlama verilmez', () => {
    const now = new Date(2026, 10, 16, 9, 0);
    const bad = { ...log('2026-11-16', '08:00', now), takenAt: '' };
    const [morning] = calculator.getTodayDoses([aspirin], [bad], now);
    expect(morning?.status).toBe('alindi');
    expect(morning?.timing).toBeUndefined();
  });
});
