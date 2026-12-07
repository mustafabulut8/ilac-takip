import { formatDateInput, fromDateInput, toDateInput } from '../date-input';

describe('formatDateInput (yazarken noktalar kendiliğinden)', () => {
  it('rakamları gün.ay.yıl biçimine koyar', () => {
    expect(formatDateInput('07122026')).toBe('07.12.2026');
    expect(formatDateInput('0712')).toBe('07.12');
    expect(formatDateInput('071')).toBe('07.1');
    expect(formatDateInput('07')).toBe('07');
    expect(formatDateInput('')).toBe('');
  });

  it('silerken nokta geri eklenmez; rakam dışı karakterler ve fazlası atılır', () => {
    expect(formatDateInput('07.')).toBe('07');
    expect(formatDateInput('07.12.')).toBe('07.12');
    expect(formatDateInput('07/12-2026')).toBe('07.12.2026');
    expect(formatDateInput('07.12.20261')).toBe('07.12.2026');
  });
});

describe('toDateInput ve fromDateInput', () => {
  it('YYYY-MM-DD ile GG.AA.YYYY arasında çevirir', () => {
    expect(toDateInput('2026-12-07')).toBe('07.12.2026');
    expect(toDateInput('bozuk')).toBe('');
    expect(fromDateInput('07.12.2026')).toBe('2026-12-07');
    expect(fromDateInput('29.02.2024')).toBe('2024-02-29');
  });

  it('eksik veya takvimde olmayan tarih null', () => {
    expect(fromDateInput('07.12')).toBeNull();
    expect(fromDateInput('31.02.2026')).toBeNull();
    expect(fromDateInput('00.12.2026')).toBeNull();
    expect(fromDateInput('07.13.2026')).toBeNull();
  });
});
