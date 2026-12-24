// Kod dondurması: yapay zekâ bölümü bu sürümde yok (ADR-047). Kullanıcıya görünen
// metinler (ekranlar, bileşenler, sabitler) ve app.json bundan söz etmemeli.
declare const __dirname: string;
const { join } = jest.requireActual<{ join(...parts: string[]): string }>('path');
const fs = jest.requireActual<{
  readdirSync(path: string, options: { withFileTypes: true }): Entry[];
  readFileSync(path: string, encoding: 'utf8'): string;
}>('fs');
type Entry = { name: string; isDirectory(): boolean };

const SRC = join(__dirname, '..');
const AI_WORDS = /yapay\s+zek[âa]/i;

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory())
      return entry.name === '__tests__' ? [] : sourceFiles(join(dir, entry.name));
    return /\.tsx?$/.test(entry.name) ? [join(dir, entry.name)] : [];
  });
}

describe('yapay zekâ metni', () => {
  it.each(['app', 'components', 'constants'])('src/%s içinde görünen metinde geçmez', (dir) => {
    const offenders = sourceFiles(join(SRC, dir)).filter((file) =>
      AI_WORDS.test(fs.readFileSync(file, 'utf8')),
    );
    expect(offenders).toEqual([]);
  });

  it('app.json içinde geçmez', () => {
    expect(fs.readFileSync(join(SRC, '../app.json'), 'utf8')).not.toMatch(AI_WORDS);
  });
});
