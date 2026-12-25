// Bütün ekran testlerini sırayla çalıştırır (e2e/README.md). Yazı boyu adımlar arasında
// `xcrun simctl ui <cihaz> content_size` ile değişir; Maestro bunu kendisi yapamaz.
//   E2E_DEVICE=<udid> node e2e/hepsi.mjs            → hepsi
//   E2E_DEVICE=<udid> node e2e/hepsi.mjs d1         → yalnızca D1 görüntüleri
//   E2E_DEVICE=<udid> node e2e/hepsi.mjs rapor      → rapor görüntüleri (gerçekçi veriyle)
//   E2E_DEVICE=<udid> node e2e/hepsi.mjs ekranlar   → bütün ekranlar + D1, iki yazı boyunda
// Kontroller için önce `test-verisi.mjs kur`, rapor için `rapor-verisi.mjs kur`; sonra `temizle`.
import { spawnSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const E2E = dirname(fileURLToPath(import.meta.url));
const device = process.env.E2E_DEVICE;
if (!device) throw new Error('E2E_DEVICE (simülatör kimliği) eksik.');

// E2E_BASLA=<akış> verilirse o akışa kadar olanlar atlanır (yarıda kalan çalıştırmayı sürdürmek
// için; o noktadaki hesap ve oturum elle hazırlanmış olmalı).
let started = !process.env.E2E_BASLA;

const SIZES = { normal: 'large', 'en-buyuk': 'accessibility-extra-extra-extra-large' };

function size(name) {
  const result = spawnSync('xcrun', ['simctl', 'ui', device, 'content_size', SIZES[name]], {
    stdio: 'inherit',
  });
  if (result.status !== 0) throw new Error('Yazı boyu değiştirilemedi.');
}

function runFlow(name, boyut) {
  console.log(`\n=== ${name} (${boyut}) ===`);
  const result = spawnSync(
    'node',
    [join(E2E, 'calistir.mjs'), resolve(E2E, 'akislar', `${name}.yaml`)],
    { stdio: 'inherit', env: { ...process.env, MAESTRO_BOYUT: boyut } },
  );
  return result.status === 0;
}

/** Simülatör sürücüsü ara sıra kaydırmada hata verir (swipe 500); akış bir kez daha denenir. */
function flow(name, boyut = 'normal') {
  if (!started && name === process.env.E2E_BASLA) started = true;
  if (!started) return;
  if (runFlow(name, boyut)) return;
  console.log(`\n${name} başarısız, yeniden deneniyor.`);
  if (!runFlow(name, boyut)) throw new Error(`${name} başarısız.`);
}

/** Akışı normal ve en büyük yazı boyunda çalıştırır; sonunda yazı boyu normale döner. */
function bothSizes(name) {
  for (const boyut of Object.keys(SIZES)) {
    size(boyut);
    flow(name, boyut);
  }
  size('normal');
}

const checks = () => {
  size('normal');
  flow('01-hasta-v1-ayarlar');
  flow('02-hasta-b3-hatirlatma-kapat');
  flow('03-aile-a8-b3-v1');
  flow('04-hasta-ayari-geri-al');
};

const d1 = () => {
  size('normal');
  flow('yardimci/hasta-giris');
  bothSizes('d1-sade');
  flow('yardimci/rol-standart');
  bothSizes('d1-standart');
  flow('yardimci/rol-sade');
  flow('yardimci/cikis');
  flow('yardimci/aile-giris');
  bothSizes('d1-aile');
  flow('yardimci/cikis');
};

/** Rapor görüntüleri (docs/ekran-goruntuleri/rapor/), normal yazı boyunda. Önce rapor-verisi kur. */
const report = () => {
  size('normal');
  flow('yardimci/hasta-giris');
  flow('rapor/r1-sade');
  flow('yardimci/rol-standart');
  flow('rapor/r2-standart');
  flow('yardimci/rol-sade');
  flow('yardimci/cikis');
  flow('rapor/r3-hos-geldiniz');
  flow('yardimci/aile-giris');
  flow('rapor/r4-aile');
  flow('yardimci/cikis');
};

/** Bütün ekranlar (docs/ekran-goruntuleri/tum-ekranlar/) ve D1, normal ve en büyük yazıda. */
const screens = () => {
  size('normal');
  flow('yardimci/oturum-kapali');
  bothSizes('ekranlar/oturumsuz');
  flow('yardimci/hasta-giris');
  bothSizes('ekranlar/sade');
  bothSizes('d1-sade');
  flow('yardimci/rol-standart');
  bothSizes('ekranlar/standart');
  bothSizes('d1-standart');
  flow('yardimci/rol-sade');
  flow('yardimci/cikis');
  flow('yardimci/aile-giris');
  bothSizes('ekranlar/aile');
  bothSizes('d1-aile');
  flow('yardimci/cikis');
};

const only = process.argv[2];
try {
  if (!only || only === 'kontroller') checks();
  if (!only || only === 'd1') d1();
  if (only === 'rapor') report();
  if (only === 'ekranlar') screens();
} finally {
  size('normal');
}
