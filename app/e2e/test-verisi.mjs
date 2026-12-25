// Maestro ekran testlerinin sunucu verisi (e2e/README.md).
//   node e2e/test-verisi.mjs kur      → bağlı hasta (A, Sade) + aile (B), bir ilaç, hastanın tahlili
//   node e2e/test-verisi.mjs temizle  → kurulan veriyi siler, hesapların önceki durumunu geri getirir
// Yalnızca .env.test'teki test hesapları kullanılır (RLS testleriyle aynı hesaplar); secret
// anahtar kullanılmaz, istekler uygulamadaki gibi RLS'ten geçer. Şifre ve e-posta ekrana ya da
// dosyaya yazılmaz; önceki durum yalnızca kimlik ve bayraklarla `.e2e-durum.json`'a yazılır.
import { Buffer } from 'node:buffer';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { APP, check, hasConsent, signIn } from './ortak.mjs';

const STATE = join(APP, '.e2e-durum.json');
const MED_ID = 'e2e-ilac-1';
const LAB_ID = 'e2e-tahlil-1';
const TINY_JPEG = Buffer.from(
  '/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=',
  'base64',
);

async function setUp() {
  if (existsSync(STATE))
    throw new Error('Önceki kurulum temizlenmemiş: önce "temizle" çalıştırın.');
  const a = await signIn('A');
  const b = await signIn('B');
  const profile = check(
    await a.db.from('profiles').select('ad, rol').eq('id', a.id).single(),
    'profil okunamadı',
  );
  const state = {
    patientId: a.id,
    caregiverId: b.id,
    patientName: profile.ad,
    originalRole: profile.rol,
    hadConsent: await hasConsent(a),
    hadLink: false,
  };
  const links = check(
    await b.db.from('care_links').select('id').eq('patient_id', a.id).eq('caregiver_id', b.id),
    'bağlantı okunamadı',
  );
  state.hadLink = links.length > 0;
  // Önce kayıt: kurulum yarıda kalsa da "temizle" neyin geri alınacağını bilir.
  writeFileSync(STATE, JSON.stringify(state, null, 2));

  if (profile.rol !== 'sade') {
    check(await a.db.from('profiles').update({ rol: 'sade' }).eq('id', a.id), 'rol değişmedi');
  }
  if (!state.hadConsent) {
    check(
      await a.db.rpc('grant_health_consent', { p_text_version: '2026-11-1' }),
      'rıza verilemedi',
    );
  }
  if (!state.hadLink) {
    const code = check(await a.db.rpc('create_invite_code'), 'kod üretilemedi')[0]?.code;
    check(
      await b.db.rpc('redeem_invite_code', { p_code: code, p_relation_label: 'Annem' }),
      'kod kullanılamadı',
    );
  }

  // İlaç: saatler ileride (21:00, 22:00), sunucu görevi test sırasında kaçırılan doz üretmez.
  const now = new Date().toISOString();
  check(
    await a.db.from('medications').upsert({
      id: MED_ID,
      owner_id: a.id,
      name: 'Metformin',
      dose: '1 tablet',
      form: 'tablet',
      amount: 1,
      unit: 'adet',
      location: '',
      meal_timing: 'full',
      times: ['21:00', '22:00'],
      schedule: { kind: 'daily' },
      duration: { kind: 'continuous' },
      start_date: now.slice(0, 10),
      past_plans: [],
      stock: 30,
      low_stock_threshold: 5,
      marked_low: false,
      photo_path: null,
      deleted_at: null,
      created_at: now,
      updated_at: now,
    }),
    'ilaç yazılamadı',
  );

  // Hastanın kendi eklediği tahlil (A8: aile silerken "Bu tahlili <ad> ekledi" yazmalı).
  const folder = `${a.id}/${LAB_ID}`;
  for (const name of ['f1.jpg', 'f1-k.jpg']) {
    check(
      await a.db.storage
        .from('lab-files')
        .upload(`${folder}/${name}`, TINY_JPEG, { contentType: 'image/jpeg', upsert: true }),
      'tahlil dosyası yüklenemedi',
    );
  }
  check(
    await a.db.from('lab_results').upsert({
      id: LAB_ID,
      owner_id: a.id,
      title: 'Hemogram',
      kinds: ['kan'],
      taken_on: now.slice(0, 10),
      place: 'Aile Sağlığı Merkezi',
      note: '',
      files: [
        {
          id: 'f1',
          kind: 'image',
          path: `${folder}/f1.jpg`,
          thumb_path: `${folder}/f1-k.jpg`,
          size_bytes: TINY_JPEG.length,
          display_name: '',
        },
      ],
      deleted_at: null,
      created_at: now,
      updated_at: now,
    }),
    'tahlil yazılamadı',
  );
  console.log(
    `Kuruldu: hasta "${state.patientName}" (Sade), aile bağlantısı ${state.hadLink ? 'vardı' : 'kuruldu'}, ilaç ve tahlil eklendi.`,
  );
}

async function tearDown() {
  if (!existsSync(STATE)) throw new Error('Kurulum kaydı yok (.e2e-durum.json).');
  const state = JSON.parse(readFileSync(STATE, 'utf8'));
  const a = await signIn('A');
  const b = await signIn('B');
  const now = new Date().toISOString();

  // Silme yumuşaktır (deleted_at); telefonlar Realtime ile kaldırır.
  check(
    await a.db.from('medications').update({ deleted_at: now, updated_at: now }).eq('id', MED_ID),
    'ilaç silinemedi',
  );
  check(
    await a.db.from('lab_results').update({ deleted_at: now, updated_at: now }).eq('id', LAB_ID),
    'tahlil silinemedi',
  );
  check(
    await a.db.storage
      .from('lab-files')
      .remove([`${a.id}/${LAB_ID}/f1.jpg`, `${a.id}/${LAB_ID}/f1-k.jpg`]),
    'tahlil dosyaları silinemedi',
  );
  if (!state.hadLink) {
    check(
      await b.db.from('care_links').delete().eq('patient_id', a.id).eq('caregiver_id', b.id),
      'bağlantı kaldırılamadı',
    );
  }
  if (!state.hadConsent) {
    check(await a.db.rpc('withdraw_health_consent'), 'rıza geri alınamadı');
  }
  if (state.originalRole !== 'sade') {
    check(
      await a.db.from('profiles').update({ rol: state.originalRole }).eq('id', a.id),
      'rol geri alınamadı',
    );
  }
  rmSync(STATE);
  console.log('Temizlendi: ilaç ve tahlil silindi, hesapların önceki durumu geri getirildi.');
}

const command = process.argv[2];
if (command === 'kur') await setUp();
else if (command === 'temizle') await tearDown();
else {
  console.error('Kullanım: node e2e/test-verisi.mjs kur|temizle');
  process.exit(1);
}
