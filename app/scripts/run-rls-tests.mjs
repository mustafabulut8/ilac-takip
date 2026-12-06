// `npm run test:rls`: RLS testlerini gerçek projede çalıştırır ve çıktıyı hem ekrana hem
// `.test-logs/rls-<zaman>.txt` dosyasına yazar (git dışı). Ara sıra başarısız olan bir test
// yeniden düşerse hata mesajı kaybolmasın (ilerleme.md, Bilinen Eksikler).
// Ek argümanlar Jest'e geçer: npm run test:rls -- adapters
import { spawn } from 'node:child_process';
import { createWriteStream, mkdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const LOGS = join(APP, '.test-logs');
mkdirSync(LOGS, { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, '-');
const file = join(LOGS, `rls-${stamp}.txt`);
const log = createWriteStream(file);
log.write(`# npm run test:rls ${process.argv.slice(2).join(' ')} · ${new Date().toISOString()}\n`);

const jest = spawn(
  'npx',
  ['jest', '--config', 'jest.rls.config.js', '--runInBand', ...process.argv.slice(2)],
  { cwd: APP, env: { ...process.env, FORCE_COLOR: '0' } },
);
jest.stdout.on('data', (chunk) => {
  process.stdout.write(chunk);
  log.write(chunk);
});
jest.stderr.on('data', (chunk) => {
  process.stderr.write(chunk);
  log.write(chunk);
});
jest.on('close', (code) => {
  log.end(`\n# çıkış kodu: ${code}\n`, () => {
    console.log(`Çıktı kaydedildi: ${relative(APP, file)}`);
    process.exit(code ?? 1);
  });
});
