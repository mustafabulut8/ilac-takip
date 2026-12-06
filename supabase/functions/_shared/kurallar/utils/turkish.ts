// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/utils/turkish.ts
import { parseTime } from './time.ts';

/** Büyük ünlü uyumu: son ünlüye göre ekin ünlüsü (iyelik eki için dar ünlü). */
const NARROW_VOWEL: Record<string, string> = {
  a: 'ı',
  ı: 'ı',
  e: 'i',
  i: 'i',
  o: 'u',
  u: 'u',
  ö: 'ü',
  ü: 'ü',
};

/**
 * Özel adın iyelik (tamlayan) eki, kesme işaretiyle: "Ayşe'nin", "Ayşe Yılmaz'ın",
 * "Oğuz'un". Ünlüyle biten ada kaynaştırma "n"si gelir. Ad boşsa boş döner.
 */
export function genitiveOf(name: string) {
  const trimmed = name.trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';
  const lower = trimmed.toLocaleLowerCase('tr-TR');
  const vowels = [...lower].filter((letter) => letter in NARROW_VOWEL);
  const vowel = NARROW_VOWEL[vowels.at(-1) ?? 'e'] ?? 'i';
  const endsWithVowel = (lower.at(-1) ?? '') in NARROW_VOWEL;
  return `${trimmed}'${endsWithVowel ? 'n' : ''}${vowel}n`;
}

/** Sayının okunuşunun son sesine göre yönelme eki: bir → e, iki → ye, altı → ya, dokuz → a. */
const UNIT_DATIVE = ['a', 'e', 'ye', 'e', 'e', 'e', 'ya', 'ye', 'e', 'a'];
/** Onlar: sıfır → a, on → a, yirmi → ye, otuz → a, kırk → a, elli → ye. */
const TEN_DATIVE = ['a', 'a', 'ye', 'a', 'a', 'ye'];

/**
 * Saatin yönelme ekiyle yazımı: "08:30'a kadar", "08:00'e", "20:00'ye". Ek, saatin
 * okunuşundaki son sözcüğe uyar: dakika sıfırsa saate, değilse dakikaya.
 */
export function clockWithDative(time: string) {
  const { hour, minute } = parseTime(time);
  const spoken = minute === 0 ? hour : minute;
  const suffix =
    spoken % 10 === 0 ? (TEN_DATIVE[spoken / 10] ?? 'a') : (UNIT_DATIVE[spoken % 10] ?? 'a');
  return `${time}'${suffix}`;
}
