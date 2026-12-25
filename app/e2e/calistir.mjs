// Maestro akışlarını test hesaplarıyla çalıştırır (e2e/README.md).
//   node e2e/calistir.mjs e2e/akislar/01-v1-sade.yaml [başka akışlar…]
// Hesaplar .env.test'ten okunur ve Maestro'ya yalnızca ortam değişkeni olarak (MAESTRO_ öneki)
// verilir: komut satırına, akış dosyalarına ve depoya yazılmaz. Maestro'nun ayrıntılı kayıtları
// (girilen metinler dahil) geçici bir klasöre yazılır ve çalıştırmadan sonra silinir.
import { spawnSync } from 'node:child_process';
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ROOT = resolve(APP, '..');
const flows = process.argv.slice(2).map((flow) => resolve(process.cwd(), flow));
if (flows.length === 0) {
  console.error('Kullanım: node e2e/calistir.mjs <akış.yaml>…');
  process.exit(1);
}

const accounts = parseEnv(readFileSync(join(APP, '.env.test'), 'utf8'));
const env = { ...process.env };
for (const key of ['A', 'B']) {
  for (const field of ['EMAIL', 'PASSWORD']) {
    const value = accounts[`RLS_${key}_${field}`];
    if (!value) throw new Error(`RLS_${key}_${field} eksik (.env.test).`);
    env[`MAESTRO_${key}_${field}`] = value;
  }
}
const java = '/opt/homebrew/opt/openjdk@17';
if (!env.JAVA_HOME && existsSync(java)) {
  env.JAVA_HOME = java;
  env.PATH = `${java}/bin:${env.PATH}`;
}

/** Akışların `takeScreenshot` ile aldığı görüntüler (Maestro'nun hata görüntüleri değil). */
function screenshotsIn(dir) {
  return readdirSync(dir, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith('.png'))
    .filter((entry) => entry.parentPath.endsWith('takeScreenshot'))
    .map((entry) => join(entry.parentPath, entry.name));
}

const SHOTS = join(ROOT, 'docs/ekran-goruntuleri');
const FOLDERS = { 'rapor-': 'rapor', 'ekran-': 'tum-ekranlar' };
const logs = mkdtempSync(join(tmpdir(), 'maestro-'));
const device = process.env.E2E_DEVICE ? ['--device', process.env.E2E_DEVICE] : [];
let status = 1;
try {
  const result = spawnSync(
    'maestro',
    [
      ...device,
      'test',
      '--debug-output',
      join(logs, 'kayit'),
      '--flatten-debug-output',
      '--test-output-dir',
      join(logs, 'cikti'),
      ...flows,
    ],
    // Maestro bazen çöküp çıkmadan kalır; süre dolunca durdurulur.
    { cwd: ROOT, env, stdio: 'inherit', timeout: 15 * 60 * 1000, killSignal: 'SIGKILL' },
  );
  status = result.status ?? 1;
  for (const file of screenshotsIn(logs)) {
    const name = file.split('/').pop();
    // Ön eke göre alt klasör: "rapor-" → rapor/, "ekran-" → tum-ekranlar/, diğerleri kökte.
    const folder = Object.entries(FOLDERS).find(([prefix]) => name.startsWith(prefix))?.[1];
    const target = folder ? join(SHOTS, folder, name) : join(SHOTS, name);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(file, target);
    console.log(`Ekran görüntüsü: ${target.slice(ROOT.length + 1)}`);
  }
} finally {
  // Ayrıntılı kayıtlar girilen metinleri içerebilir; saklanmaz.
  rmSync(logs, { recursive: true, force: true });
}
process.exit(status);
