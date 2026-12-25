// Rapor ekran görüntüleri için gerçekçi örnek veri (e2e/README.md).
//   node e2e/rapor-verisi.mjs kur      → hasta "Murat" (A), aile "Mustafa" (B), dört ilaç, bir haftalık
//                                        doz geçmişi (bugün biri kaçırılmış), iki tahlil
//   node e2e/rapor-verisi.mjs cihaz <manifest.json>
//                                     → aynı alınmış dozları hastanın telefonuna (AsyncStorage) yazar;
//                                        telefon kendi dozlarını sunucudan çekmez. Uygulama kapalı olmalı.
//   node e2e/rapor-verisi.mjs temizle  → hepsini siler; adları, rolü, rızayı, bağlantıyı ve aile
//                                        e-posta tercihini önceki hâline getirir
// Yalnızca .env.test'teki test hesapları kullanılır. Kaçırılan doz için sunucu görevi e-posta
// göndermesin diye aile üyesinin e-posta tercihi kurulumda kapatılır, temizlikte geri gelir.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

import { APP, check, hasConsent, signIn } from './ortak.mjs';

const STATE = join(APP, '.rapor-durum.json');
const SAMPLES = join(APP, 'e2e/ornek');
const PATIENT_NAME = 'Murat';
const CAREGIVER_NAME = 'Mustafa';
const HISTORY_DAYS = 6;

/** Bugün kaçırılan tek doz: Tansiyon ilacı 20:00 (kayıt yok). Geçmişte iki kaçırılmış doz. */
const MEDICATIONS = [
  {
    id: 'rapor-tansiyon',
    name: 'Tansiyon ilacı',
    dose: '1 tablet',
    form: 'tablet',
    unit: 'adet',
    meal_timing: 'full',
    times: ['08:00', '20:00'],
    stock: 56,
    missed: ['20:00@0', '20:00@3'],
  },
  {
    id: 'rapor-dvitamini',
    name: 'D vitamini',
    dose: '1 kapsül',
    form: 'capsule',
    unit: 'adet',
    meal_timing: 'any',
    times: ['09:00'],
    stock: 24,
    missed: [],
  },
  {
    id: 'rapor-seker',
    name: 'Şeker ilacı',
    dose: '1 tablet',
    form: 'tablet',
    unit: 'adet',
    meal_timing: 'full',
    times: ['13:00'],
    stock: 4,
    missed: ['13:00@2'],
  },
  {
    id: 'rapor-kolesterol',
    name: 'Kolesterol ilacı',
    dose: '1 tablet',
    form: 'tablet',
    unit: 'adet',
    meal_timing: 'any',
    times: ['23:30'],
    stock: 28,
    missed: [],
  },
];

const LABS = [
  {
    id: 'rapor-hemogram',
    title: 'Hemogram',
    kinds: ['kan'],
    place: 'Aile Sağlığı Merkezi',
    file: 'hemogram',
  },
  {
    id: 'rapor-biyokimya',
    title: 'Biyokimya',
    kinds: ['kan'],
    place: 'Devlet Hastanesi',
    file: 'biyokimya',
  },
];

const pad = (n) => String(n).padStart(2, '0');
/** Telefonun yerel takvim günü (YYYY-AA-GG). */
const localDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function daysAgo(n) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

/** Alınmış dozlar: saatten birkaç dakika sonra; gelecekteki ve kaçırılmış dozlar hariç. */
function takenDoses(medication) {
  const now = new Date();
  const doses = [];
  for (let ago = HISTORY_DAYS; ago >= 0; ago--) {
    for (const time of medication.times) {
      if (medication.missed.includes(`${time}@${ago}`)) continue;
      const [h, m] = time.split(':').map(Number);
      const taken = daysAgo(ago);
      taken.setHours(h, m + 4 + ((ago * 7) % 20), 0, 0);
      const scheduled = daysAgo(ago);
      scheduled.setHours(h, m, 0, 0);
      if (scheduled > now) continue;
      doses.push({ date: localDate(scheduled), time, takenAt: taken.toISOString() });
    }
  }
  return doses;
}

/** Hesapların kurulumdan önceki hâli: temizlikte geri getirilir. */
async function previousState(a, b) {
  const pa = check(await a.db.from('profiles').select('ad, rol').eq('id', a.id).single(), 'profil');
  const pb = check(await b.db.from('profiles').select('ad').eq('id', b.id).single(), 'profil');
  const pref = check(
    await b.db.from('notification_preferences').select('email_alerts').eq('user_id', b.id),
    'e-posta tercihi',
  );
  const links = check(
    await b.db.from('care_links').select('id, relation_label').eq('patient_id', a.id),
    'bağlantı',
  );
  return {
    patientName: pa.ad,
    patientRole: pa.rol,
    caregiverName: pb.ad,
    hadConsent: await hasConsent(a),
    hadLink: links.length > 0,
    relationLabel: links[0]?.relation_label ?? null,
    emailPref: pref[0]?.email_alerts ?? null,
  };
}

/** Adlar, rol, e-posta tercihi, rıza ve aile bağlantısı. */
async function prepareAccounts(a, b, state) {
  check(
    await a.db.from('profiles').update({ ad: PATIENT_NAME, rol: 'sade' }).eq('id', a.id),
    'hasta profili',
  );
  check(await b.db.from('profiles').update({ ad: CAREGIVER_NAME }).eq('id', b.id), 'aile profili');
  // Yalnızca email_alerts güncellenebilir (sütun yetkisi); satır yoksa eklenir.
  check(
    state.emailPref === null
      ? await b.db.from('notification_preferences').insert({ user_id: b.id, email_alerts: false })
      : await b.db
          .from('notification_preferences')
          .update({ email_alerts: false })
          .eq('user_id', b.id),
    'e-posta tercihi kapatılamadı',
  );
  if (!state.hadConsent) {
    check(await a.db.rpc('grant_health_consent', { p_text_version: '2026-11-1' }), 'rıza');
  }
  if (!state.hadLink) {
    const code = check(await a.db.rpc('create_invite_code'), 'kod')[0]?.code;
    check(
      await b.db.rpc('redeem_invite_code', { p_code: code, p_relation_label: 'Babam' }),
      'kod kullanılamadı',
    );
  } else {
    check(
      await b.db.from('care_links').update({ relation_label: 'Babam' }).eq('patient_id', a.id),
      'yakınlık',
    );
  }
}

/** İlaçlar ve bir haftalık alınmış dozlar. */
async function addMedications(a) {
  const now = new Date().toISOString();
  // Bir hafta önce eklenmiş gibi: uygulama, eklendiği günden önceki dozları göstermez
  // ("Yarın başlıyor"); geçmiş dozların görünmesi için kayıt tarihi geçmişte olmalı.
  const added = daysAgo(HISTORY_DAYS);
  added.setHours(7, 0, 0, 0);
  for (const medication of MEDICATIONS) {
    const { missed: _missed, ...row } = medication;
    check(
      await a.db.from('medications').upsert({
        ...row,
        owner_id: a.id,
        amount: 1,
        location: '',
        schedule: { kind: 'daily' },
        duration: { kind: 'continuous' },
        start_date: localDate(daysAgo(HISTORY_DAYS)),
        past_plans: [],
        low_stock_threshold: 5,
        marked_low: false,
        photo_path: null,
        deleted_at: null,
        created_at: added.toISOString(),
        updated_at: now,
      }),
      `${medication.name} yazılamadı`,
    );
    for (const dose of takenDoses(medication)) {
      check(
        await a.db.rpc('record_dose', {
          p_id: `${medication.id}_${dose.date}_${dose.time}`,
          p_medication_id: medication.id,
          p_scheduled_date: dose.date,
          p_scheduled_time: dose.time,
          p_taken_at: dose.takenAt,
          p_amount: 0,
        }),
        `${medication.name} dozu yazılamadı`,
      );
    }
  }
}

/** Örnek tahlil görselleriyle iki tahlil. */
async function addLabs(a, labIds) {
  const now = new Date().toISOString();
  for (const lab of LABS) {
    const id = labIds[lab.id];
    const folder = `${a.id}/${id}`;
    const image = readFileSync(join(SAMPLES, `${lab.file}.jpg`));
    const thumb = readFileSync(join(SAMPLES, `${lab.file}-k.jpg`));
    for (const [name, bytes] of [
      ['s1.jpg', image],
      ['s1-k.jpg', thumb],
    ]) {
      check(
        await a.db.storage
          .from('lab-files')
          .upload(`${folder}/${name}`, bytes, { contentType: 'image/jpeg', upsert: true }),
        'tahlil dosyası yüklenemedi',
      );
    }
    check(
      await a.db.from('lab_results').upsert({
        id,
        owner_id: a.id,
        title: lab.title,
        kinds: lab.kinds,
        taken_on: localDate(daysAgo(3)),
        place: lab.place,
        note: '',
        files: [
          {
            id: 's1',
            kind: 'image',
            path: `${folder}/s1.jpg`,
            thumb_path: `${folder}/s1-k.jpg`,
            size_bytes: image.length,
            display_name: '',
          },
        ],
        deleted_at: null,
        created_at: now,
        updated_at: now,
      }),
      `${lab.title} yazılamadı`,
    );
  }
}

/** Önceki testlerden kalan, görülmemiş panel uyarıları görüntüye girmesin: geçici olarak görüldü. */
async function hideOldAlerts(b) {
  const rows = check(
    await b.db
      .from('alert_deliveries')
      .select('id')
      .eq('caregiver_id', b.id)
      .eq('channel', 'panel')
      .is('seen_at', null),
    'eski uyarılar',
  );
  const ids = rows.map((row) => row.id);
  if (ids.length > 0) {
    check(
      await b.db
        .from('alert_deliveries')
        .update({ seen_at: new Date().toISOString() })
        .in('id', ids),
      'eski uyarılar gizlenemedi',
    );
  }
  return ids;
}

async function setUp() {
  if (existsSync(STATE))
    throw new Error('Önceki kurulum temizlenmemiş: önce "temizle" çalıştırın.');
  const a = await signIn('A');
  const b = await signIn('B');
  const state = await previousState(a, b);
  // Önce kayıt: kurulum yarıda kalsa da "temizle" neyin geri alınacağını bilir.
  writeFileSync(STATE, JSON.stringify(state, null, 2));
  state.hiddenAlerts = await hideOldAlerts(b);
  writeFileSync(STATE, JSON.stringify(state, null, 2));
  await prepareAccounts(a, b, state);
  await addMedications(a);
  // Silinen tahlil sunucuda geri gelmez: her kurulum yeni kimlik kullanır, kimlikler kayda yazılır.
  const run = Date.now().toString(36);
  state.labIds = Object.fromEntries(LABS.map((lab) => [lab.id, `${lab.id}-${run}`]));
  writeFileSync(STATE, JSON.stringify(state, null, 2));
  await addLabs(a, state.labIds);
  console.log(
    `Kuruldu: hasta "${PATIENT_NAME}", aile "${CAREGIVER_NAME}", ${MEDICATIONS.length} ilaç, ${LABS.length} tahlil.`,
  );
}

async function tearDown() {
  if (!existsSync(STATE)) throw new Error('Kurulum kaydı yok (.rapor-durum.json).');
  const state = JSON.parse(readFileSync(STATE, 'utf8'));
  const a = await signIn('A');
  const b = await signIn('B');
  const now = new Date().toISOString();
  const medIds = MEDICATIONS.map((m) => m.id);

  check(await a.db.from('dose_logs').delete().in('medication_id', medIds), 'doz kayıtları');
  check(
    await a.db.from('medications').update({ deleted_at: now, updated_at: now }).in('id', medIds),
    'ilaçlar silinemedi',
  );
  for (const id of Object.values(state.labIds ?? {})) {
    check(
      await a.db.from('lab_results').update({ deleted_at: now, updated_at: now }).eq('id', id),
      'tahlil silinemedi',
    );
    check(
      await a.db.storage
        .from('lab-files')
        .remove([`${a.id}/${id}/s1.jpg`, `${a.id}/${id}/s1-k.jpg`]),
      'tahlil dosyaları silinemedi',
    );
  }
  // Kaçırılan doz uyarıları sunucu görevinindir ve silinemez; aile tarafında "görüldü" olur.
  const alerts = check(
    await b.db.from('family_alerts').select('id').in('medication_id', medIds),
    'uyarılar',
  );
  if (alerts.length > 0) {
    check(
      await b.db
        .from('alert_deliveries')
        .update({ seen_at: now })
        .in(
          'alert_id',
          alerts.map((alert) => alert.id),
        )
        .is('seen_at', null),
      'uyarılar görüldü yapılamadı',
    );
  }
  if (state.hiddenAlerts?.length) {
    check(
      await b.db.from('alert_deliveries').update({ seen_at: null }).in('id', state.hiddenAlerts),
      'eski uyarılar geri getirilemedi',
    );
  }
  if (state.hadLink) {
    check(
      await b.db
        .from('care_links')
        .update({ relation_label: state.relationLabel })
        .eq('patient_id', a.id),
      'yakınlık geri alınamadı',
    );
  } else {
    check(await b.db.from('care_links').delete().eq('patient_id', a.id), 'bağlantı');
  }
  if (!state.hadConsent) check(await a.db.rpc('withdraw_health_consent'), 'rıza');
  // Satır silinemez (kural yok); satır yokken varsayılan zaten açıktı (true).
  check(
    await b.db
      .from('notification_preferences')
      .update({ email_alerts: state.emailPref ?? true })
      .eq('user_id', b.id),
    'e-posta tercihi',
  );
  check(
    await a.db
      .from('profiles')
      .update({ ad: state.patientName, rol: state.patientRole })
      .eq('id', a.id),
    'hasta profili',
  );
  check(await b.db.from('profiles').update({ ad: state.caregiverName }).eq('id', b.id), 'aile');
  rmSync(STATE);
  console.log('Temizlendi: örnek veri silindi, hesapların önceki durumu geri getirildi.');
}

/** Hastanın telefonundaki `u:<kimlik>:doseLogs` anahtarına alınmış dozları yazar. */
async function writeDeviceDoses(manifestPath) {
  if (!manifestPath || !existsSync(manifestPath)) throw new Error('manifest.json yolu gerekli.');
  const a = await signIn('A');
  const key = `u:${a.id}:doseLogs`;
  const logs = MEDICATIONS.flatMap((medication) =>
    takenDoses(medication).map((dose) => ({
      id: `${medication.id}_${dose.date}_${dose.time}`,
      medicationId: medication.id,
      date: dose.date,
      time: dose.time,
      takenAt: dose.takenAt,
    })),
  );
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const value = JSON.stringify(logs);
  if (manifest[key] === null) {
    // Büyük değerler ayrı dosyadadır (adı anahtarın MD5'i).
    writeFileSync(join(dirname(manifestPath), createHash('md5').update(key).digest('hex')), value);
  } else {
    manifest[key] = value;
    writeFileSync(manifestPath, JSON.stringify(manifest));
  }
  console.log(`Telefona ${logs.length} alınmış doz yazıldı.`);
}

const command = process.argv[2];
if (command === 'kur') await setUp();
else if (command === 'temizle') await tearDown();
else if (command === 'cihaz') await writeDeviceDoses(process.argv[3]);
else {
  console.error('Kullanım: node e2e/rapor-verisi.mjs kur|cihaz <manifest.json>|temizle');
  process.exit(1);
}
