import { makeMedication } from '@/test-utils/fakes';

import { doseAnnouncement } from '../dose-announcement';

describe('doseAnnouncement (uygulama açıkken okunan metin, ADR-039)', () => {
  const parol = makeMedication({ name: 'Parol', dose: '1 tablet', mealTiming: 'full' });

  it('Türkçe: ilaç vakti, ad, doz ve aç/tok bilgisi', () => {
    expect(doseAnnouncement(parol, 'tr')).toBe('İlaç vakti. Parol, 1 tablet. Tok karnına alın.');
    expect(doseAnnouncement({ ...parol, mealTiming: 'empty' }, 'tr')).toBe(
      'İlaç vakti. Parol, 1 tablet. Aç karnına alın.',
    );
  });

  it('İngilizce: aynı bilgiler İngilizce kalıpla', () => {
    expect(doseAnnouncement(parol, 'en')).toBe('Medicine time. Parol, 1 tablet. Take with food.');
    expect(doseAnnouncement({ ...parol, mealTiming: 'empty' }, 'en')).toBe(
      'Medicine time. Parol, 1 tablet. Take on an empty stomach.',
    );
  });

  it('aç veya tok farketmiyorsa aç/tok cümlesi okunmaz', () => {
    expect(doseAnnouncement({ ...parol, mealTiming: 'any' }, 'tr')).toBe(
      'İlaç vakti. Parol, 1 tablet.',
    );
    expect(doseAnnouncement({ ...parol, mealTiming: 'any' }, 'en')).toBe(
      'Medicine time. Parol, 1 tablet.',
    );
  });
});
