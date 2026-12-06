// Sunucu kurallarını uygulamadan Edge Function'lara kopyalar (tur3-plan D2, ADR-033).
//   npm run paylas             → supabase/functions/_shared/kurallar/ yeniden üretilir
//   npm run paylas -- --kontrol → kopya kaynaktan farklıysa hata (kontrol ve CI)
// Giriş dosyasının import ağacı dolaşılır; `@/…` ve göreli yollar Deno'nun anladığı `.ts`
// uzantılı göreli yollara, `zod` `npm:zod@<sürüm>`'e çevrilir. İzin verilmeyen klasör veya
// paket görülürse hata verir.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(APP, 'src');
const OUT = resolve(APP, '../supabase/functions/_shared/kurallar');
const ENTRY = join(SRC, 'domain/server-rules.ts');
const ALLOWED_DIRS = ['domain', 'models', 'services', 'utils', 'validation', 'types', 'errors'];
const ZOD_VERSION = JSON.parse(readFileSync(join(APP, 'package.json'), 'utf8')).dependencies.zod;
const HEADER =
  '// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/{path}\n';
const IMPORT = /(\bfrom\s+|\bimport\s+|\bimport\()(['"])([^'"]+)\2/g;

function resolveLocal(fromFile, specifier) {
  const base = specifier.startsWith('@/')
    ? join(SRC, specifier.slice(2))
    : resolve(dirname(fromFile), specifier);
  for (const candidate of [`${base}.ts`, join(base, 'index.ts')]) {
    if (existsSync(candidate)) return candidate;
  }
  throw new Error(`${relative(APP, fromFile)}: '${specifier}' bulunamadı (yalnızca .ts).`);
}

function checkAllowed(file, importer) {
  const top = relative(SRC, file).split('/')[0];
  if (!ALLOWED_DIRS.includes(top) || file.includes('__tests__')) {
    throw new Error(`${relative(APP, importer)} → ${relative(APP, file)}: sunucuya kopyalanamaz.`);
  }
}

/** Kaynak dosya → kopyanın metni; ağaçtaki yerel dosyalar `queue`'ya eklenir. */
function rewrite(file, queue) {
  const text = readFileSync(file, 'utf8');
  const body = text.replace(IMPORT, (match, keyword, quote, specifier) => {
    if (specifier === 'zod') return `${keyword}${quote}npm:zod@${ZOD_VERSION}${quote}`;
    if (!specifier.startsWith('@/') && !specifier.startsWith('.')) {
      throw new Error(`${relative(APP, file)}: '${specifier}' paketi sunucuya kopyalanamaz.`);
    }
    const target = resolveLocal(file, specifier);
    checkAllowed(target, file);
    queue.push(target);
    let path = relative(dirname(file), target);
    if (!path.startsWith('.')) path = `./${path}`;
    return `${keyword}${quote}${path}${quote}`;
  });
  return HEADER.replace('{path}', relative(SRC, file)) + body;
}

function build() {
  const files = new Map();
  const queue = [ENTRY];
  while (queue.length > 0) {
    const file = queue.pop();
    if (files.has(file)) continue;
    files.set(file, rewrite(file, queue));
  }
  return new Map([...files].map(([file, text]) => [relative(SRC, file), text]));
}

function listOut(dir = OUT, prefix = '') {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory()
      ? listOut(join(dir, entry.name), `${prefix}${entry.name}/`)
      : [`${prefix}${entry.name}`],
  );
}

const expected = build();
if (process.argv.includes('--kontrol')) {
  const actual = listOut();
  const stale = [
    ...[...expected]
      .filter(([path, text]) => {
        const file = join(OUT, path);
        return !existsSync(file) || readFileSync(file, 'utf8') !== text;
      })
      .map(([path]) => path),
    ...actual.filter((path) => !expected.has(path)),
  ];
  if (stale.length > 0) {
    console.error(
      `Sunucu kuralları güncel değil (${stale.join(', ')}). "npm run paylas" çalıştırın.`,
    );
    process.exit(1);
  }
  console.log(`Sunucu kuralları güncel (${expected.size} dosya).`);
} else {
  rmSync(OUT, { recursive: true, force: true });
  for (const [path, text] of expected) {
    mkdirSync(dirname(join(OUT, path)), { recursive: true });
    writeFileSync(join(OUT, path), text);
  }
  console.log(`${expected.size} dosya kopyalandı: ${relative(APP, OUT)}`);
}
