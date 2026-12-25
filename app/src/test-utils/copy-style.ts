/**
 * Arayüz metni yazım kuralı (docs/arayuz-metinleri.md). Kaynaktaki metinleri tarayan test
 * (`ui-copy.test.ts`) bunu kullanır.
 * - Cümle düzeni: yalnız ilk harf büyük; özel adlar, kısaltmalar ve ekran adları hariç.
 * - Düğme ve başlıkta (`label`) nokta yok; tam cümlede (`sentence`) nokta, soru veya ünlem var.
 * - Tırnak “ ”; saat 08:30; kişi adına gelen ek kesmeyle (Murat'ın).
 */
export type CopyKind = 'label' | 'sentence' | 'text';
export type CopyProblem =
  | 'title-case'
  | 'all-caps'
  | 'label-period'
  | 'sentence-period'
  | 'straight-quote'
  | 'time-format'
  | 'missing-apostrophe';

/** Birden çok kelimeli özel adlar: önce bunlar çıkarılır. */
const PROPER_PHRASES = [
  'İlaç Takip ve Aile Bilgilendirme Sistemi',
  'İlaç Takip',
  'Kişisel Verilerin Korunması Kanunu',
  'Avrupa Birliği',
  'Ayşe Yılmaz',
  'Mustafa Bulut',
];

/** Tek kelimelik özel adlar, ay ve gün adları, cümle içinde anılan ekran adları. */
const PROPER_WORDS = new Set([
  ...['Türkçe', 'English', 'İngilizce', 'Türkiye', 'İrlanda', 'Supabase', 'Resend', 'Expo'],
  ...['Android', 'Apple', 'Google', 'Murat', 'Mustafa', 'Ayşe'],
  ...['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül'],
  ...['Ekim', 'Kasım', 'Aralık', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'],
  ...['Cumartesi', 'Pazar'],
  ...['Ayarlar', 'Bildirimler', 'Bugün', 'İlaçlarım', 'Geçmiş', 'Tahlillerim', 'Gizlilik'],
]);

/** Büyük harfle yazılan kısaltmalar; bunların dışında tamamı büyük harfli kelime olmaz. */
const ACRONYMS = new Set(['KVKK', 'PDF', 'SMS', 'MB', 'ADR', 'ID', 'URL']);
const ALL_CAPS_WORD = /^[A-ZÇĞİÖŞÜ]{2,}$/;

const PLACEHOLDER = /\$\{[^}]*\}/g;
const PERSON_SUFFIX = /\$\{[^}]*name[^}]*\}[a-zçğıöşü]/i;
/** Bir parçayı bitiren ayraçlar: sonraki parça yeni bir ad gibi büyük harfle başlayabilir. */
const SEGMENT_BREAK = /\s[·•/|>—–-]\s|\n|<[^>]*>/;
const UPPER_START = /^[A-ZÇĞİÖŞÜ][a-zçğıöşü]/;
const CAMEL_CASE = /^[A-ZÇĞİÖŞÜa-zçğıöşü]+[a-zçğıöşü][A-ZÇĞİÖŞÜ]/;
const OPENING = /^[“"‘'(«]/;
const CLOSING = /[”"’'),.;:!?»]+$/;

/** Yer tutucunun yerine geçen işaret; ondan sonra yeni cümle başlayabilir. */
const MARK = '⟨⟩';

function plain(text: string): string {
  let result = text.replace(PLACEHOLDER, MARK);
  for (const phrase of PROPER_PHRASES) result = result.split(phrase).join(MARK);
  return result;
}

function hasAllCaps(text: string): boolean {
  return plain(text)
    .replace(/<[^>]*>/g, ' ')
    .split(/[^A-Za-zÇĞİÖŞÜçğıöşü]+/)
    .some((word) => ALL_CAPS_WORD.test(word) && !ACRONYMS.has(word));
}

function isAllowedWord(word: string): boolean {
  const base = word.split(/['’]/)[0] ?? word;
  return ACRONYMS.has(base) || CAMEL_CASE.test(base) || PROPER_WORDS.has(base);
}

function hasTitleCase(text: string): boolean {
  return plain(text)
    .split(SEGMENT_BREAK)
    .some((segment) => {
      const tokens = segment.trim().split(/\s+/);
      return tokens.some((token, index) => {
        if (index === 0) return false;
        const previous = tokens[index - 1] ?? '';
        if (/[.!?:]["”’']?$/.test(previous) || previous === MARK || OPENING.test(token))
          return false;
        const word = token.replace(OPENING, '').replace(CLOSING, '');
        return UPPER_START.test(word) && !isAllowedWord(word);
      });
    });
}

function hasStraightQuote(text: string): boolean {
  const visible = text.replace(PLACEHOLDER, MARK).replace(/<[^>]*>/g, ' ');
  return (
    visible.includes('"') || visible.includes('&quot;') || /(^|[\s(])'[^'\s][^']*'/.test(visible)
  );
}

function hasBadTime(text: string): boolean {
  const visible = text.replace(PLACEHOLDER, MARK);
  return /(^|[^\d.:])\d:\d{2}\b/.test(visible) || /(^|[^\d.])\d{1,2}\.\d{2}(?![\d.])/.test(visible);
}

function lacksSentenceEnd(text: string): boolean {
  const trimmed = text.trim();
  if (/\$\{[^}]*\}$/.test(trimmed)) return false;
  if (trimmed.split(/\s+/).length < 3) return false;
  return !/[.!?…:][”"’)]?$/.test(trimmed);
}

export function copyProblemsOf(text: string, kind: CopyKind): CopyProblem[] {
  const problems: CopyProblem[] = [];
  if (hasTitleCase(text)) problems.push('title-case');
  if (hasAllCaps(text)) problems.push('all-caps');
  if (kind === 'label' && /[^.]\.$/.test(text.trim())) problems.push('label-period');
  if (kind === 'sentence' && lacksSentenceEnd(text)) problems.push('sentence-period');
  if (hasStraightQuote(text)) problems.push('straight-quote');
  if (hasBadTime(text)) problems.push('time-format');
  if (PERSON_SUFFIX.test(text)) problems.push('missing-apostrophe');
  return problems;
}
