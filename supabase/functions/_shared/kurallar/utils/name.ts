// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/utils/name.ts
/**
 * Kişi adını gösterilecek ve saklanacak biçime getirir: fazla boşluklar atılır, her kelimenin
 * baş harfi Türkçe kurallarla büyütülür ("ilker" → "İlker", "ılgın" → "Ilgın").
 * Harflerin geri kalanına dokunulmaz; zaten büyük yazılmış ad değişmez.
 */
export function formatPersonName(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toLocaleUpperCase('tr-TR') + word.slice(1))
    .join(' ');
}
