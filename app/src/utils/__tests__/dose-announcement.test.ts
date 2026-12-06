import { makeMedication } from '@/test-utils/fakes';

import { doseAnnouncement, doseSpeech } from '../dose-announcement';

describe('doseSpeech ("Dinle" düğmesinin okuduğu metin)', () => {
  const parol = makeMedication({ name: 'Parol', dose: '1 tablet', mealTiming: 'full' });

  it('Türkçe: ad, doz, aç/tok bilgisi ve saat', () => {
    expect(doseSpeech(parol, '08:00', 'tr')).toBe('Parol, 1 tablet. Tok karnına alın. Saat 08:00.');
  });

  it('İngilizce: aynı bilgiler İngilizce kalıpla', () => {
    expect(doseSpeech(parol, '08:00', 'en')).toBe('Parol, 1 tablet. Take with food. At 08:00.');
  });

  it('aç veya tok farketmiyorsa aç/tok cümlesi okunmaz', () => {
    expect(doseSpeech({ ...parol, mealTiming: 'any' }, '20:30', 'tr')).toBe(
      'Parol, 1 tablet. Saat 20:30.',
    );
  });
});

describe('doseAnnouncement (uygulama açıkken okunan metin, ADR-039)', () => {
  const parol = makeMedication({ name: 'Parol', dose: '1 tablet', mealTiming: 'full' });

  it('Türkçe: "İlaç vakti." ve ardından "Dinle" ile aynı metin', () => {
    expect(doseAnnouncement(parol, '08:00', 'tr')).toBe(
      'İlaç vakti. Parol, 1 tablet. Tok karnına alın. Saat 08:00.',
    );
    expect(doseAnnouncement({ ...parol, mealTiming: 'empty' }, '08:00', 'tr')).toBe(
      'İlaç vakti. Parol, 1 tablet. Aç karnına alın. Saat 08:00.',
    );
  });

  it('İngilizce: aynı bilgiler İngilizce kalıpla', () => {
    expect(doseAnnouncement(parol, '08:00', 'en')).toBe(
      'Medicine time. Parol, 1 tablet. Take with food. At 08:00.',
    );
    expect(doseAnnouncement({ ...parol, mealTiming: 'empty' }, '08:00', 'en')).toBe(
      'Medicine time. Parol, 1 tablet. Take on an empty stomach. At 08:00.',
    );
  });

  it('aç veya tok farketmiyorsa aç/tok cümlesi okunmaz', () => {
    expect(doseAnnouncement({ ...parol, mealTiming: 'any' }, '08:00', 'tr')).toBe(
      'İlaç vakti. Parol, 1 tablet. Saat 08:00.',
    );
    expect(doseAnnouncement({ ...parol, mealTiming: 'any' }, '08:00', 'en')).toBe(
      'Medicine time. Parol, 1 tablet. At 08:00.',
    );
  });
});
