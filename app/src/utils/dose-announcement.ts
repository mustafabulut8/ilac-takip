import type { MealTiming, Medication, SpeechLanguage } from '@/models';

type Phrases = {
  opening: string;
  meal: Record<MealTiming, string>;
  time: (time: string) => string;
};

/** Dile göre kalıplar; "aç veya tok" okunmaz. */
const PHRASES: Record<SpeechLanguage, Phrases> = {
  tr: {
    opening: 'İlaç vakti.',
    meal: { empty: 'Aç karnına alın.', full: 'Tok karnına alın.', any: '' },
    time: (time) => `Saat ${time}.`,
  },
  en: {
    opening: 'Medicine time.',
    meal: { empty: 'Take on an empty stomach.', full: 'Take with food.', any: '' },
    time: (time) => `At ${time}.`,
  },
};

type SpokenMedication = Pick<Medication, 'name' | 'dose' | 'mealTiming'>;

/**
 * Bir dozun sesli okunan metni; "Dinle" düğmesi bunu okur: "Parol, 1 tablet. Tok karnına
 * alın. Saat 08:00." Yalnızca kullanıcının girdiği bilgiler okunur; yorum yok (ADR-028).
 * Sesli okumanın tek kaynağıdır; bildirim okuması da bunu kullanır.
 */
export function doseSpeech(
  { name, dose, mealTiming }: SpokenMedication,
  time: string,
  language: SpeechLanguage,
): string {
  const phrases = PHRASES[language];
  return [`${name}, ${dose}.`, phrases.meal[mealTiming], phrases.time(time)]
    .filter(Boolean)
    .join(' ');
}

/**
 * Uygulama açıkken gelen doz bildiriminde okunacak metin (ADR-039): başına "İlaç vakti."
 * eklenmiş `doseSpeech`. "Dinle"de bu giriş yoktur; doz saati henüz gelmemiş olabilir.
 */
export function doseAnnouncement(
  medication: SpokenMedication,
  time: string,
  language: SpeechLanguage,
): string {
  return `${PHRASES[language].opening} ${doseSpeech(medication, time, language)}`;
}
