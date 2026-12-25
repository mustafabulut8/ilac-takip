// Kilit: kullanıcıya görünen bütün metinler yazım kuralına uyar ve aynı şey her ekranda aynı
// adla geçer (docs/arayuz-metinleri.md). Kural `test-utils/copy-style.ts`'tedir.
import { copyProblemsOf } from '@/test-utils/copy-style';
import { collectUiCopy } from '@/test-utils/ui-copy';

declare const __dirname: string;
const { join } = jest.requireActual<{ join(...parts: string[]): string }>('path');
const fs = jest.requireActual<{
  readFileSync(path: string, encoding: 'utf8'): string;
  writeFileSync(path: string, data: string): void;
}>('fs');
declare const process: { env: Record<string, string | undefined> };

const REPO = join(__dirname, '../../..');
const entries = collectUiCopy(REPO, [
  'app/src',
  'supabase/functions/aile-bildirimi',
  'supabase/functions/hesabi-sil',
]);

const KIND_NAMES = { label: 'Düğme/başlık', sentence: 'Cümle', text: 'Metin' } as const;

/** docs/arayuz-metinleri.md: bütün görünen metinler tek tabloda (`npm run metinler`). */
function copyTable(): string {
  const cell = (text: string) => text.replace(/\|/g, '\\|');
  const rows = entries.map(
    (e) =>
      `| \`${e.file.replace(/^app\/src\//, '')}:${e.line}\` | ${KIND_NAMES[e.kind]} | ${cell(e.text)} |`,
  );
  return [
    '# Arayüz metinleri',
    '',
    'Kullanıcıya görünen bütün metinler: ekranlar, düğmeler, sekmeler, uyarılar, bildirimler,',
    'e-posta ve PDF şablonları. `npm run metinler` ile kaynaktan üretilir; elle düzenlenmez.',
    'Yazım kuralı `src/test-utils/copy-style.ts`, kilidi `src/__tests__/ui-copy.test.ts`.',
    '',
    '## Kural',
    '',
    '- Cümle düzeni: yalnız ilk harf büyük (“Aile paneli”, “Aydınlatma metni”). Özel adlar,',
    '  KVKK ve PDF gibi kısaltmalar, ay ve gün adları ile cümle içinde anılan ekran adları',
    '  (Ayarlar, Bugün, İlaçlarım…) büyük harfle başlar.',
    '- Düğme ve başlıkta nokta yok; tam cümlede nokta (ya da soru, ünlem) var.',
    '- Tırnak “ ”; saat 08:30 biçiminde; kişi adına gelen ek kesmeyle (Murat’ın).',
    '- Aynı şey her ekranda aynı adla geçer:',
    '',
    '| Kullanılmaz | Kullanılır |',
    '| --- | --- |',
    ...CANONICAL_NAMES.map(([variant, canonical]) => `| ${variant} | ${canonical} |`),
    '',
    `## Metinler (${entries.length})`,
    '',
    '| Yer | Tür | Metin |',
    '| --- | --- | --- |',
    ...rows,
    '',
  ].join('\n');
}

/** Bir kavramın tek adı: soldaki biçimler kullanılmaz, sağdaki kullanılır. */
const CANONICAL_NAMES: readonly [variant: string, canonical: string][] = [
  ['Aile Paneli', 'Aile paneli'],
  ['Aydınlatma Metni', 'Aydınlatma metni'],
  ['KVKK Aydınlatma Metni', 'KVKK aydınlatma metni'],
  ['Tahliller', 'Tahlilleri yönet'],
  ['Rapor oluştur', 'Doktor için rapor'],
  ['Kodla bağlan', 'Yakınımı bağla'],
];

describe('arayüz metinleri', () => {
  it('çıkarıcı metinleri bulur (boş tarama kuralı aldatmasın)', () => {
    expect(entries.length).toBeGreaterThan(500);
    expect(entries.some((e) => e.text === 'Doktor için rapor' && e.kind === 'label')).toBe(true);
    // Tek kelimelik başlıklar da taranır (ör. Ayarlar'daki bölüm adları).
    expect(entries.some((e) => e.file.endsWith('ayarlar.tsx') && /^gizlilik$/i.test(e.text))).toBe(
      true,
    );
  });

  it('yazım kuralına uyar', () => {
    const problems = entries.flatMap((entry) => {
      const found = copyProblemsOf(entry.text, entry.kind);
      return found.length
        ? [`${entry.file}:${entry.line} [${found.join(', ')}] ${entry.text}`]
        : [];
    });
    expect(problems).toEqual([]);
  });

  it('aynı şey her ekranda aynı adla geçer', () => {
    const offenders = entries
      .filter((entry) => CANONICAL_NAMES.some(([variant]) => entry.text === variant))
      .map((entry) => `${entry.file}:${entry.line} ${entry.text}`);
    expect(offenders).toEqual([]);
  });

  it('app.json izin metinleri tam cümledir ve kurala uyar', () => {
    const appJson = fs.readFileSync(join(REPO, 'app/app.json'), 'utf8');
    const texts = [...appJson.matchAll(/"\w*Permission": "([^"]+)"/g)].map(
      (match) => match[1] ?? '',
    );
    expect(texts.length).toBeGreaterThan(0);
    expect(texts.flatMap((text) => copyProblemsOf(text, 'sentence'))).toEqual([]);
  });

  if (process.env.ARAYUZ_METINLERI === '1') {
    it('docs/arayuz-metinleri.md tablosunu yazar', () => {
      fs.writeFileSync(join(REPO, 'docs/arayuz-metinleri.md'), copyTable());
    });
  }
});
