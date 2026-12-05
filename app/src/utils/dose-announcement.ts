import type { MealTiming, Medication, SpeechLanguage } from '@/models';

/** Dile göre kalıplar; "aç veya tok" okunmaz. */
const PHRASES: Record<SpeechLanguage, { opening: string; meal: Record<MealTiming, string> }> = {
  tr: {
    opening: 'İlaç vakti.',
    meal: { empty: 'Aç karnına alın.', full: 'Tok karnına alın.', any: '' },
  },
  en: {
    opening: 'Medicine time.',
    meal: { empty: 'Take on an empty stomach.', full: 'Take with food.', any: '' },
  },
};

/**
 * Uygulama açıkken gelen doz bildiriminde okunacak metin (ADR-039): "İlaç vakti. Parol,
 * 1 tablet. Tok karnına alın." Yalnızca kullanıcının girdiği bilgiler okunur; yorum yok
 * (ADR-028).
 */
export function doseAnnouncement(
  { name, dose, mealTiming }: Pick<Medication, 'name' | 'dose' | 'mealTiming'>,
  language: SpeechLanguage,
): string {
  const { opening, meal } = PHRASES[language];
  return [opening, `${name}, ${dose}.`, meal[mealTiming]].filter(Boolean).join(' ');
}
