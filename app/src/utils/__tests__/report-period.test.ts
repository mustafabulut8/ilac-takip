import { periodError, presetPeriod } from '../report-period';

const NOW = new Date(2026, 11, 5, 15, 0);

describe('rapor dönemi', () => {
  it('hazır dönemler bugünle biter', () => {
    expect(presetPeriod('week', NOW)).toEqual({ from: '2026-11-29', to: '2026-12-05' });
    expect(presetPeriod('month', NOW)).toEqual({ from: '2026-11-06', to: '2026-12-05' });
    expect(presetPeriod('quarter', NOW)).toEqual({ from: '2026-09-07', to: '2026-12-05' });
  });

  it('özel dönem: bitiş bugünü geçemez, başlangıç bitişten sonra olamaz, en fazla 1 yıl', () => {
    expect(periodError({ from: '2026-11-01', to: '2026-12-05' }, NOW)).toBeNull();
    expect(periodError({ from: '2026-11-01', to: '2026-12-06' }, NOW)).toBe(
      'Bitiş tarihi bugünden sonra olamaz.',
    );
    expect(periodError({ from: '2026-11-10', to: '2026-11-09' }, NOW)).toBe(
      'Başlangıç tarihi bitişten sonra olamaz.',
    );
    expect(periodError({ from: '2025-12-05', to: '2026-12-05' }, NOW)).toBe(
      'Rapor en fazla 1 yıllık olabilir.',
    );
    expect(periodError({ from: '2025-12-06', to: '2026-12-05' }, NOW)).toBeNull();
  });
});
