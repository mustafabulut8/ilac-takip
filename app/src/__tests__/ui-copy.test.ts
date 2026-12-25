// Kilit: kullanıcıya görünen bütün metinler yazım kuralına uyar ve aynı şey her ekranda aynı
// adla geçer (docs/arayuz-metinleri.md). Kural `test-utils/copy-style.ts`'tedir.
import { copyProblemsOf } from '@/test-utils/copy-style';
import { collectUiCopy } from '@/test-utils/ui-copy';

declare const __dirname: string;
const { join } = jest.requireActual<{ join(...parts: string[]): string }>('path');
const fs = jest.requireActual<{ readFileSync(path: string, encoding: 'utf8'): string }>('fs');

const REPO = join(__dirname, '../../..');
const entries = collectUiCopy(REPO, [
  'app/src',
  'supabase/functions/aile-bildirimi',
  'supabase/functions/hesabi-sil',
]);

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
});
