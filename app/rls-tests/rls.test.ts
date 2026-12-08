import {
  signInAs,
  testLab,
  testLabFile,
  testMedication,
  TINY_JPEG,
  type TestUser,
  consentApiFor,
} from './clients';

/**
 * RLS kurallarının çalıştırılabilir hâli (docs/tur2-parca2-plan.md, b ve h bölümleri).
 *
 * Hesaplar: A (sade, takip edilen), B (aile, A'ya bağlanır), C (aile, bağlı değil),
 * E (sade, rıza vermemiş). D (aile) yalnızca elle SQL testi için açılır. Testler sırayla çalışır ve önceki adımın kurduğu duruma
 * dayanır. Sonunda A rızasını geri alır; bu hem geri almayı dener hem de A'nın
 * sunucudaki test verisini temizler.
 *
 * Deneme sınırı yalnızca başarısız denemeleri sayar. Bu dosyada yalnızca başarılı kod
 * kullanımı vardır; bu yüzden paket art arda istendiği kadar çalıştırılabilir. Yanlış ve
 * kullanılmış kodlar ile sınırın kendisi `rate-limit.test.ts`'te kendi hesabıyla (F)
 * denenir. Süresi dolmuş kod elle SQL ile denenir: supabase/tests/elle/davet-kodu.sql.
 */

jest.setTimeout(30_000);

let a: TestUser;
let b: TestUser;
let c: TestUser;
let e: TestUser;
let inviteCode: string;
const run = Date.now().toString(36);
const id = (name: string) => `${name}-${run}`;
const medId = (name: string) => `rls-test-${id(name)}`;
const photoPath = () => `${a.id}/rls-test-${run}.jpg`;

beforeAll(async () => {
  [a, b, c, e] = await Promise.all([
    signInAs('A', 'Test Sade', 'sade'),
    signInAs('B', 'Test Aile', 'aile'),
    signInAs('C', 'Test Yabancı', 'aile'),
    signInAs('E', 'Test Rızasız', 'sade'),
    // D yalnızca elle SQL testinde (deneme sınırı) kullanılır; burada hesabı açılır.
    signInAs('D', 'Test Deneme', 'aile'),
  ]);
  // E'nin önceki çalıştırmadan kalmış rızası olmasın.
  await e.db.rpc('withdraw_health_consent');
});

describe('rıza ve eşleşme', () => {
  it('rızasız kişi sunucuya ilaç yazamaz ve kod üretemez', async () => {
    const insert = await e.db.from('medications').insert(testMedication(id('e'), e.id));
    expect(insert.error).not.toBeNull();
    const code = await e.db.rpc('create_invite_code');
    expect(code.error?.message).toContain('consent_required');
  });

  it('aile rolü rıza veremez ve kod üretemez', async () => {
    expect(
      (await b.db.rpc('grant_health_consent', { p_text_version: 'test' })).error,
    ).not.toBeNull();
    expect((await b.db.rpc('create_invite_code')).error).not.toBeNull();
  });

  it('A rıza verir ve 6 haneli kod üretir', async () => {
    expect((await a.db.rpc('grant_health_consent', { p_text_version: 'test' })).error).toBeNull();
    const { data, error } = await a.db.rpc('create_invite_code');
    expect(error).toBeNull();
    inviteCode = data?.[0]?.code ?? '';
    expect(inviteCode).toMatch(/^\d{6}$/);
  });

  it('sade rolü kodu kullanamaz', async () => {
    const { error } = await e.db.rpc('redeem_invite_code', {
      p_code: inviteCode,
      p_relation_label: 'Annem',
    });
    expect(error?.message).toContain('role_not_allowed');
  });

  it("B kodla bağlanır ve A'nın adını alır", async () => {
    const { data, error } = await b.db.rpc('redeem_invite_code', {
      p_code: inviteCode,
      p_relation_label: 'Annem',
    });
    expect(error).toBeNull();
    if (data?.[0]?.status === 'too_many_attempts') {
      throw new Error(
        'Deneme sınırı doldu (saatte 5). Testleri bir saat sonra yeniden çalıştırın.',
      );
    }
    expect(data?.[0]).toMatchObject({ status: 'ok', patient_id: a.id, patient_name: 'Test Sade' });
  });
});

describe('eşleşmeden sonra', () => {
  it('kullanılan kod işaretlenir: kim, ne zaman kullandı', async () => {
    const { data } = await a.db
      .from('invite_codes')
      .select('used_by, used_at')
      .eq('code', inviteCode)
      .not('used_at', 'is', null)
      .single();
    expect(data?.used_by).toBe(b.id);
  });

  it('başarılı kullanım deneme sayılmaz: B art arda 6 yeni kodla bağlanabilir', async () => {
    for (let attempt = 1; attempt <= 6; attempt += 1) {
      const code = (await a.db.rpc('create_invite_code')).data?.[0]?.code ?? '';
      const { data } = await b.db.rpc('redeem_invite_code', {
        p_code: code,
        p_relation_label: 'Annem',
      });
      expect({ attempt, status: data?.[0]?.status }).toEqual({ attempt, status: 'ok' });
    }
  });

  it('bağlantı tabloya doğrudan eklenemez', async () => {
    const { error } = await c.db
      .from('care_links')
      .insert({ caregiver_id: c.id, patient_id: a.id, relation_label: 'Annem' });
    expect(error).not.toBeNull();
  });

  it('bağlı kişiler birbirinin profilini görür, yabancı göremez', async () => {
    expect((await b.db.from('profiles').select('ad').eq('id', a.id)).data).toEqual([
      { ad: 'Test Sade' },
    ]);
    expect((await a.db.from('profiles').select('ad').eq('id', b.id)).data).toEqual([
      { ad: 'Test Aile' },
    ]);
    expect((await c.db.from('profiles').select('ad').eq('id', a.id)).data).toEqual([]);
  });
});

describe('profil: ad ve saat dilimi (3. parça)', () => {
  const zoneOf = async (id: string) =>
    (await a.db.from('profiles').select('time_zone').eq('id', id).single()).data?.time_zone;

  it('A kendi saat dilimini yazar ve değiştirir; tanınmayan ad reddedilir', async () => {
    expect(
      (await a.db.from('profiles').update({ time_zone: 'Asia/Famagusta' }).eq('id', a.id)).error,
    ).toBeNull();
    expect(await zoneOf(a.id)).toBe('Asia/Famagusta');
    expect(
      (await a.db.from('profiles').update({ time_zone: 'Europe/Istanbul' }).eq('id', a.id)).error,
    ).toBeNull();
    expect(await zoneOf(a.id)).toBe('Europe/Istanbul');

    const { error } = await a.db
      .from('profiles')
      .update({ time_zone: 'Mars/Olympus' })
      .eq('id', a.id);
    expect(error?.message).toContain('invalid_time_zone');
    expect(await zoneOf(a.id)).toBe('Europe/Istanbul');
  });

  it('başkasının adını veya saat dilimini kimse değiştiremez', async () => {
    await b.db.from('profiles').update({ ad: 'Değişti', time_zone: 'UTC' }).eq('id', a.id);
    await c.db.from('profiles').update({ ad: 'Değişti', time_zone: 'UTC' }).eq('id', a.id);
    const { data } = await a.db.from('profiles').select('ad, time_zone').eq('id', a.id).single();
    expect(data).toEqual({ ad: 'Test Sade', time_zone: 'Europe/Istanbul' });
  });

  it('A adını değiştirir; boş ad reddedilir', async () => {
    expect((await a.db.from('profiles').update({ ad: '   ' }).eq('id', a.id)).error).not.toBeNull();
    expect(
      (await a.db.from('profiles').update({ ad: 'Test Sade' }).eq('id', a.id)).error,
    ).toBeNull();
  });
});

describe('ilaçlar', () => {
  it('A kendi ilacını ekler; ekleyen sunucuda yazılır, "telefona ulaştı" dolar', async () => {
    const { data, error } = await a.db
      .from('medications')
      .insert(testMedication(id('a'), a.id))
      .select('created_by, delivered_at')
      .single();
    expect(error).toBeNull();
    expect(data?.created_by).toBe(a.id);
    expect(data?.delivered_at).not.toBeNull();
  });

  it('B, A için ilaç ekler; ekleyen B, "telefona ulaştı" boş', async () => {
    const { data, error } = await b.db
      .from('medications')
      .insert(testMedication(id('b'), a.id, { created_by: a.id }))
      .select('created_by, delivered_at')
      .single();
    expect(error).toBeNull();
    expect(data).toEqual({ created_by: b.id, delivered_at: null });
  });

  it("ilaç başına hatırlatma: B, A'nın ilacında değiştirir; geçersiz değer reddedilir (ADR-045)", async () => {
    const changed = await b.db
      .from('medications')
      .update({ reminder: 'off' })
      .eq('id', medId('a'))
      .select('reminder')
      .single();
    expect(changed.error).toBeNull();
    expect(changed.data?.reminder).toBe('off');
    const invalid = await a.db
      .from('medications')
      .update({ reminder: 'yuksek' })
      .eq('id', medId('a'))
      .select('id');
    expect(invalid.error?.code).toBe('23514');
    expect(
      (
        await c.db
          .from('medications')
          .update({ reminder: 'silent' })
          .eq('id', medId('a'))
          .select('id')
      ).data,
    ).toEqual([]);
    expect(
      (await a.db.from('medications').update({ reminder: 'general' }).eq('id', medId('a'))).error,
    ).toBeNull();
  });

  it("B, A'nın ilaçlarını okur; C göremez ve ekleyemez", async () => {
    const own = await b.db.from('medications').select('id').eq('owner_id', a.id);
    expect(own.data?.map((row) => row.id)).toEqual(
      expect.arrayContaining([medId('a'), medId('b')]),
    );
    expect((await c.db.from('medications').select('id').eq('owner_id', a.id)).data).toEqual([]);
    expect(
      (await c.db.from('medications').insert(testMedication(id('c'), a.id))).error,
    ).not.toBeNull();
  });
});

describe('ilaç sürümleri ve silme', () => {
  it('B adı değiştirince "telefona ulaştı" boşalır; eski sürümle işaretlenemez', async () => {
    const before = await a.db
      .from('medications')
      .select('server_updated_at')
      .eq('id', medId('a'))
      .single();
    const changed = await b.db
      .from('medications')
      .update({ name: 'Yeni Ad', updated_at: new Date().toISOString() })
      .eq('id', medId('a'))
      .select('delivered_at, server_updated_at')
      .single();
    expect(changed.data?.delivered_at).toBeNull();

    const stale = await a.db.rpc('mark_delivered', {
      p_items: [{ id: medId('a'), server_updated_at: before.data?.server_updated_at }],
    });
    expect(stale.data).toBe(0);
    const fresh = await a.db.rpc('mark_delivered', {
      p_items: [{ id: medId('a'), server_updated_at: changed.data?.server_updated_at }],
    });
    expect(fresh.data).toBe(1);
  });

  it('B "telefona ulaştı" bilgisini kendisi dolduramaz', async () => {
    const { data } = await b.db
      .from('medications')
      .update({ delivered_at: new Date().toISOString() })
      .eq('id', medId('b'))
      .select('delivered_at')
      .single();
    expect(data?.delivered_at).toBeNull();
  });

  it('eski updated_at ile gelen değişiklik yeniyi ezmez ve sonuçta satır dönmez', async () => {
    const old = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { data, error } = await b.db
      .from('medications')
      .update({ name: 'Eski Değişiklik', updated_at: old })
      .eq('id', medId('a'))
      .select('id');
    expect(error).toBeNull();
    // İstemci "atlandı"yı boş sonuçtan anlar ve satırı yeniden çeker.
    expect(data).toEqual([]);
    const current = await a.db.from('medications').select('name').eq('id', medId('a')).single();
    expect(current.data?.name).toBe('Yeni Ad');
  });

  it('sahip değiştirilemez, ilaç gerçekten silinemez (yalnızca deleted_at)', async () => {
    const move = await b.db.from('medications').update({ owner_id: c.id }).eq('id', medId('b'));
    expect(move.error).not.toBeNull();

    const hardDelete = await a.db.from('medications').delete().eq('id', medId('b')).select('id');
    expect(hardDelete.data ?? []).toEqual([]);

    const soft = await b.db
      .from('medications')
      .update({ deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq('id', medId('b'))
      .select('deleted_at')
      .single();
    expect(soft.data?.deleted_at).not.toBeNull();
  });
});

describe('doz kayıtları', () => {
  const dose = () => ({
    p_id: `${medId('a')}_2026-11-27_08:00`,
    p_medication_id: medId('a'),
    p_scheduled_date: '2026-11-27',
    p_scheduled_time: '08:00',
    p_taken_at: new Date().toISOString(),
    p_amount: 1,
  });

  it('A dozu kaydeder; aynı doz ikinci kez gönderilince stok bir kez düşer', async () => {
    expect((await a.db.rpc('record_dose', dose())).data).toBe(true);
    expect((await a.db.rpc('record_dose', dose())).data).toBe(false);
    const { data } = await a.db.from('medications').select('stock').eq('id', medId('a')).single();
    expect(data?.stock).toBe(9);
  });

  it('B doz kayıtlarını okur ama yazamaz; C göremez', async () => {
    expect((await b.db.from('dose_logs').select('id').eq('owner_id', a.id)).data).toEqual([
      { id: dose().p_id },
    ]);
    expect(
      (
        await b.db.rpc('record_dose', {
          ...dose(),
          p_id: `${medId('a')}_2026-11-27_20:00`,
          p_scheduled_time: '20:00',
        })
      ).error,
    ).not.toBeNull();
    expect((await c.db.from('dose_logs').select('id').eq('owner_id', a.id)).data).toEqual([]);
  });

  const at = (time: string) => ({
    p_id: `${medId('a')}_2026-11-28_${time}`,
    p_medication_id: medId('a'),
    p_scheduled_date: '2026-11-28',
    p_scheduled_time: time,
  });
  const stockOfA = async () =>
    (await a.db.from('medications').select('stock').eq('id', medId('a')).single()).data?.stock;

  it('A dozu atlar: durum "skipped", stok değişmez; aynı doz yeniden atlanamaz', async () => {
    const before = await stockOfA();
    expect((await a.db.rpc('skip_dose', at('08:00'))).data).toBe(true);
    expect((await a.db.rpc('skip_dose', at('08:00'))).data).toBe(false);
    const { data } = await b.db
      .from('dose_logs')
      .select('status, taken_at')
      .eq('id', at('08:00').p_id)
      .single();
    expect(data).toEqual({ status: 'skipped', taken_at: null });
    expect(await stockOfA()).toBe(before);
  });

  it('B ve C atlayamaz ve geri alamaz', async () => {
    expect((await b.db.rpc('skip_dose', at('20:00'))).error).not.toBeNull();
    await b.db.rpc('undo_dose', { p_id: dose().p_id, p_amount: 1 });
    await c.db.rpc('undo_dose', { p_id: dose().p_id, p_amount: 1 });
    expect((await a.db.from('dose_logs').select('id').eq('id', dose().p_id)).data).toHaveLength(1);
  });

  it('A alınan dozu geri alır: kayıt gerçekten silinir, stok bir kez geri gelir', async () => {
    const versionOfA = async () =>
      (
        await a.db
          .from('medications')
          .select('updated_at, delivered_at')
          .eq('id', medId('a'))
          .single()
      ).data;
    const before = await stockOfA();
    const versionBefore = await versionOfA();

    expect((await a.db.rpc('undo_dose', { p_id: dose().p_id, p_amount: 1 })).data).toBe(true);
    expect((await a.db.rpc('undo_dose', { p_id: dose().p_id, p_amount: 1 })).data).toBe(false);

    expect(await stockOfA()).toBe(Number(before) + 1);
    // Satır sahibinin kendi okumasında da yok (RLS delete kuralı çalıştı).
    expect((await a.db.from('dose_logs').select('id').eq('id', dose().p_id)).data).toEqual([]);
    expect((await b.db.from('dose_logs').select('id').eq('id', dose().p_id)).data).toEqual([]);
    // Stok güncellemesi tetikleyicide atlanmadı ve "telefona ulaştı" boşalmadı.
    const versionAfter = await versionOfA();
    expect(versionAfter?.updated_at).toBe(versionBefore?.updated_at);
    expect(versionAfter?.delivered_at).not.toBeNull();
  });

  it('atlanan dozun geri alınması stoğu değiştirmez; eksi miktar reddedilir', async () => {
    const before = await stockOfA();
    expect((await a.db.rpc('undo_dose', { p_id: at('08:00').p_id, p_amount: 1 })).data).toBe(true);
    expect(await stockOfA()).toBe(before);
    expect((await a.db.rpc('undo_dose', { p_id: 'x', p_amount: -1 })).error).not.toBeNull();
  });
});

describe('telefon durumu', () => {
  it('A yazar; B okur ama yazamaz; C göremez', async () => {
    const until = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    expect(
      (await a.db.from('device_status').upsert({ owner_id: a.id, reminders_until: until })).error,
    ).toBeNull();
    const seen = await b.db
      .from('device_status')
      .select('reminders_until')
      .eq('owner_id', a.id)
      .single();
    expect(new Date(seen.data?.reminders_until ?? 0).toISOString()).toBe(until);
    const write = await b.db
      .from('device_status')
      .update({ reminders_until: null })
      .eq('owner_id', a.id)
      .select('owner_id');
    expect(write.data ?? []).toEqual([]);
    expect((await c.db.from('device_status').select('owner_id').eq('owner_id', a.id)).data).toEqual(
      [],
    );
  });

  it('genel uyarı ayarı (reminder_mode): A yazar, B okur ama değiştiremez; geçersiz değer reddedilir', async () => {
    expect(
      (await a.db.from('device_status').upsert({ owner_id: a.id, reminder_mode: 'off' })).error,
    ).toBeNull();
    const seen = await b.db
      .from('device_status')
      .select('reminder_mode')
      .eq('owner_id', a.id)
      .single();
    expect(seen.data?.reminder_mode).toBe('off');
    const write = await b.db
      .from('device_status')
      .update({ reminder_mode: 'sound' })
      .eq('owner_id', a.id)
      .select('owner_id');
    expect(write.data ?? []).toEqual([]);
    const invalid = await a.db
      .from('device_status')
      .upsert({ owner_id: a.id, reminder_mode: 'yuksek' });
    expect(invalid.error?.code).toBe('23514');
  });
});

describe('fotoğraflar', () => {
  it("A yükler; B görür; C göremez ve A'nın klasörüne yükleyemez", async () => {
    const bucket = (user: TestUser) => user.db.storage.from('medication-photos');
    expect(
      (await bucket(a).upload(photoPath(), TINY_JPEG, { contentType: 'image/jpeg' })).error,
    ).toBeNull();
    expect((await bucket(b).createSignedUrl(photoPath(), 60)).error).toBeNull();
    expect((await bucket(c).createSignedUrl(photoPath(), 60)).error).not.toBeNull();
    expect(
      (
        await bucket(c).upload(`${a.id}/rls-test-c-${run}.jpg`, TINY_JPEG, {
          contentType: 'image/jpeg',
        })
      ).error,
    ).not.toBeNull();
  });
});

describe('tahliller (lab_results, 5. parça; ADR-041)', () => {
  const labId = (name: string) => `rls-test-${id(name)}`;
  const labs = (user: TestUser) => user.db.from('lab_results');
  const bucket = (user: TestUser) => user.db.storage.from('lab-files');
  const filePath = (lab: string, file: string) => `${a.id}/${labId(lab)}/${file}.jpg`;
  const MB = 1024 * 1024;

  it('rızasız kişi tahlil yazamaz', async () => {
    expect((await labs(e).insert(testLab(id('e'), e.id))).error).not.toBeNull();
  });

  it('A kendi tahlilini ekler; ekleyen sunucuda yazılır', async () => {
    const { data, error } = await labs(a)
      .insert(testLab(id('lab-a'), a.id, { created_by: b.id }))
      .select('created_by')
      .single();
    expect(error).toBeNull();
    expect(data?.created_by).toBe(a.id);
  });

  it('B, A için tahlil ekler (ekleyen B); A ikisini de okur; C göremez ve ekleyemez', async () => {
    const added = await labs(b)
      .insert(testLab(id('lab-b'), a.id))
      .select('created_by')
      .single();
    expect(added.error).toBeNull();
    expect(added.data?.created_by).toBe(b.id);

    const seen = await labs(a).select('id').eq('owner_id', a.id);
    expect(seen.data?.map((row) => row.id)).toEqual(
      expect.arrayContaining([labId('lab-a'), labId('lab-b')]),
    );
    expect((await labs(c).select('id').eq('owner_id', a.id)).data).toEqual([]);
    expect((await labs(c).insert(testLab(id('lab-c'), a.id))).error).not.toBeNull();
  });

  it("B, A'nın eklediğini de değiştirir (7 Aralık kuralı); C değiştiremez; satır gerçekten silinemez", async () => {
    const later = new Date(Date.now() + 1000).toISOString();
    const foreign = await labs(b)
      .update({ note: 'B not ekledi', updated_at: later })
      .eq('id', labId('lab-a'))
      .select('note, created_by');
    expect(foreign.error).toBeNull();
    // Değiştiren B olsa da ekleyen A kalır.
    expect(foreign.data).toEqual([{ note: 'B not ekledi', created_by: a.id }]);
    const stranger = await labs(c)
      .update({ note: 'C', updated_at: new Date(Date.now() + 1500).toISOString() })
      .eq('id', labId('lab-a'))
      .select('id');
    expect(stranger.data ?? []).toEqual([]);
    const own = await labs(b)
      .update({ title: 'B kendi tahlili', updated_at: later })
      .eq('id', labId('lab-b'))
      .select('title');
    expect(own.error).toBeNull();
    expect(own.data).toEqual([{ title: 'B kendi tahlili' }]);
    // Satır gerçekten silinemez; silme deleted_at ile yapılır.
    await labs(a).delete().eq('id', labId('lab-a'));
    expect((await labs(a).select('id').eq('id', labId('lab-a'))).data).toHaveLength(1);
  });

  it('türler: birden çok tür sabit sırada saklanır; boş, bilinmeyen ve tekrar eden reddedilir', async () => {
    const insert = (name: string, kinds: string[]) =>
      labs(a)
        .insert(testLab(id(name), a.id, { kinds }))
        .select('kinds');
    const multi = await insert('tur-coklu', ['idrar', 'kan']);
    expect(multi.error).toBeNull();
    expect(multi.data).toEqual([{ kinds: ['kan', 'idrar'] }]);
    for (const [name, kinds] of [
      ['tur-bos', []],
      ['tur-yabanci', ['kan', 'kemik']],
      ['tur-tekrar', ['kan', 'kan']],
    ] as const) {
      expect((await insert(name, [...kinds])).error?.message).toContain('lab_results_kinds_check');
    }
    const later = new Date(Date.now() + 1000).toISOString();
    await labs(a).update({ deleted_at: later, updated_at: later }).eq('id', labId('tur-coklu'));
  });

  it("A (sahip) B'nin eklediğini de değiştirir; sahip ve ekleyen değiştirilemez", async () => {
    const later = new Date(Date.now() + 2000).toISOString();
    const changed = await labs(a)
      .update({ note: 'A not ekledi', updated_at: later })
      .eq('id', labId('lab-b'))
      .select('note');
    expect(changed.data).toEqual([{ note: 'A not ekledi' }]);
    expect(
      (await labs(a).update({ created_by: a.id }).eq('id', labId('lab-b'))).error,
    ).not.toBeNull();
    expect(
      (await labs(a).update({ owner_id: c.id }).eq('id', labId('lab-b'))).error,
    ).not.toBeNull();
  });

  it('eski updated_at ile gelen değişiklik yeniyi ezmez', async () => {
    const old = new Date(Date.now() - 60_000).toISOString();
    const result = await labs(a)
      .update({ title: 'Eski', updated_at: old })
      .eq('id', labId('lab-b'))
      .select('title');
    expect(result.data ?? []).toEqual([]);
    const now = await labs(a).select('title').eq('id', labId('lab-b')).single();
    expect(now.data?.title).toBe('B kendi tahlili');
  });

  it('kurallar: en fazla 10 sayfa, başka klasöre yol, gelecek tarih, boş başlık reddedilir', async () => {
    const lab = labId('kural');
    const insert = (overrides: Parameters<typeof testLab>[2]) =>
      labs(a).insert(testLab(id('kural'), a.id, overrides));
    const eleven = Array.from({ length: 11 }, (_, index) => testLabFile(a.id, lab, `f${index}`));
    expect((await insert({ files: eleven })).error?.message).toContain('lab_files_invalid');
    expect((await insert({ files: [] })).error?.message).toContain('lab_files_invalid');
    expect((await insert({ files: [testLabFile(c.id, lab, 'f1')] })).error?.message).toContain(
      'lab_files_invalid',
    );
    expect(
      (await insert({ files: [testLabFile(a.id, labId('baska'), 'f1')] })).error?.message,
    ).toContain('lab_files_invalid');
    expect(
      (await insert({ files: [testLabFile(a.id, lab, 'f1', 10 * MB + 1)] })).error?.message,
    ).toContain('lab_files_invalid');
    const future = new Date(Date.now() + 3 * 86_400_000).toISOString().slice(0, 10);
    expect((await insert({ taken_on: future })).error?.message).toContain('lab_date_in_future');
    expect((await insert({ title: '  ' })).error?.message).toContain('lab_results_title_check');
    // Aynı kurallarla geçerli kayıt yazılabilir (hata başka bir nedenden gelmiyor).
    expect((await insert({})).error).toBeNull();
    await labs(a)
      .update({ deleted_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      .eq('id', lab);
  });

  it('kişi başına 100 MB kotası aşılamaz', async () => {
    const big = (name: string) =>
      Array.from({ length: 10 }, (_, index) =>
        testLabFile(a.id, labId(name), `f${index}`, 10 * MB),
      );
    // A'nın var olan tahlilleriyle birlikte 100 MB'ı bir bayt bile aşan kayıt reddedilir.
    const over = await labs(a).insert(testLab(id('kota'), a.id, { files: big('kota') }));
    expect(over.error?.message).toContain('lab_quota');
  });

  it('dosyalar: A yükler, B görür, C göremez; PNG reddedilir', async () => {
    const path = filePath('lab-a', 'f1');
    expect(
      (await bucket(a).upload(path, TINY_JPEG, { contentType: 'image/jpeg', upsert: true })).error,
    ).toBeNull();
    expect((await bucket(b).createSignedUrl(path, 60)).error).toBeNull();
    expect((await bucket(c).createSignedUrl(path, 60)).error).not.toBeNull();
    expect(
      (await bucket(c).upload(filePath('lab-a', 'c1'), TINY_JPEG, { contentType: 'image/jpeg' }))
        .error,
    ).not.toBeNull();
    expect(
      (await bucket(a).upload(filePath('lab-a', 'png'), TINY_JPEG, { contentType: 'image/png' }))
        .error,
    ).not.toBeNull();
  });

  it("dosyalar: B, A'nın eklediği tahlilin dosyasını yükler ve siler; bağlı olmayan C silemez", async () => {
    const path = filePath('lab-a', 'b1');
    expect(
      (await bucket(b).upload(path, TINY_JPEG, { contentType: 'image/jpeg', upsert: true })).error,
    ).toBeNull();
    // C silemez: dosya yerinde kalır.
    expect((await bucket(c).remove([path])).data ?? []).toEqual([]);
    expect((await bucket(a).createSignedUrl(path, 60)).error).toBeNull();
    // B siler: kovadan gerçekten gider.
    expect((await bucket(b).remove([path])).data).toHaveLength(1);
    const left = await bucket(a).list(`${a.id}/${labId('lab-a')}`);
    expect(left.data?.map((item) => item.name)).not.toContain('b1.jpg');
    expect(
      (
        await bucket(b).upload(filePath('lab-b', 'f1'), TINY_JPEG, {
          contentType: 'image/jpeg',
          upsert: true,
        })
      ).error,
    ).toBeNull();
  });

  it('dosya başına 10 MB: büyük dosya reddedilir', async () => {
    const tooBig = new Uint8Array(10 * MB + 1);
    expect(
      (await bucket(a).upload(filePath('lab-a', 'buyuk'), tooBig, { contentType: 'image/jpeg' }))
        .error,
    ).not.toBeNull();
  }, 60_000);

  it('B kendi tahlilini siler (deleted_at): bilgiler sunucuda tutulmaz', async () => {
    const later = new Date(Date.now() + 3000).toISOString();
    const deleted = await labs(b)
      .update({ deleted_at: later, updated_at: later })
      .eq('id', labId('lab-b'))
      .select('title, place, note, files, deleted_at');
    expect(deleted.error).toBeNull();
    expect(deleted.data?.[0]).toMatchObject({ title: '-', place: '', note: '', files: [] });
    expect(deleted.data?.[0]?.deleted_at).not.toBeNull();
    await bucket(b).remove([filePath('lab-b', 'f1')]);
    // A'nın test dosyası; rıza geri alınırken dosyaların silinmesi 9. adımda eklenecek.
    await bucket(a).remove([filePath('lab-a', 'f1')]);
  });
});

describe('rızanın geri alınması', () => {
  it('A geri alınca sunucudaki verisi ve bağlantısı silinir; B artık bir şey göremez', async () => {
    // Uygulamanın adaptörüyle ve uygulamadaki sırayla: önce fotoğraflar, sonra RPC.
    const consent = consentApiFor(a.db);
    await consent.removeOwnPhotos();
    await consent.withdraw();
    const left = await a.db.storage.from('medication-photos').list(a.id);
    expect(left.data).toEqual([]);

    expect((await a.db.from('medications').select('id').eq('owner_id', a.id)).data).toEqual([]);
    expect((await b.db.from('medications').select('id').eq('owner_id', a.id)).data).toEqual([]);
    expect((await b.db.from('dose_logs').select('id').eq('owner_id', a.id)).data).toEqual([]);
    expect((await a.db.from('lab_results').select('id').eq('owner_id', a.id)).data).toEqual([]);
    expect((await b.db.from('care_links').select('id').eq('patient_id', a.id)).data).toEqual([]);
    expect((await b.db.from('profiles').select('id').eq('id', a.id)).data).toEqual([]);
    // Rıza yokken yeniden yazılamaz.
    expect(
      (await a.db.from('medications').insert(testMedication(id('sonra'), a.id))).error,
    ).not.toBeNull();
  });
});

describe('aile uyarıları (family_alerts, 3. parça D)', () => {
  const alert = {
    patient_id: '',
    dose_id: 'x_2026-12-05_08:00',
    medication_id: 'x',
    medication_name: 'Sahte',
    kind: 'missed',
    scheduled_at: '2026-12-05T05:00:00Z',
  };

  it('uyarıyı yalnızca sunucu görevi yazar: hasta, aile ve yabancı ekleyemez', async () => {
    for (const client of [a, b, c]) {
      const { error } = await client.db
        .from('family_alerts')
        .insert({ ...alert, patient_id: a.id });
      expect(error).not.toBeNull();
    }
  });

  it('aile ve yabancı okumada hata almaz; yabancı hiçbir uyarı görmez', async () => {
    expect((await b.db.from('family_alerts').select('id').eq('patient_id', a.id)).error).toBeNull();
    expect((await c.db.from('family_alerts').select('id')).data).toEqual([]);
  });

  it('görevin hasta listesi oturumlu kullanıcıya kapalı', async () => {
    expect((await a.db.rpc('family_alert_patients')).error?.code).toBe('42501');
  });
});

describe('uyarı teslimatları ve bildirim tercihi (3. parça E)', () => {
  it('teslimatı yalnızca sunucu görevi yazar; kimse başkasınınkini görmez', async () => {
    for (const client of [a, b, c]) {
      const { error } = await client.db.from('alert_deliveries').insert({
        alert_id: '00000000-0000-0000-0000-000000000000',
        caregiver_id: client.id,
        channel: 'panel',
      });
      expect(error).not.toBeNull();
    }
    expect((await c.db.from('alert_deliveries').select('id')).data).toEqual([]);
  });

  it('herkes yalnızca kendi e-posta tercihini yazar ve okur', async () => {
    expect(
      (await b.db.from('notification_preferences').upsert({ user_id: b.id, email_alerts: false }))
        .error,
    ).toBeNull();
    expect(
      (await b.db.from('notification_preferences').select('email_alerts').eq('user_id', b.id)).data,
    ).toEqual([{ email_alerts: false }]);
    expect(
      (await c.db.from('notification_preferences').select('email_alerts').eq('user_id', b.id)).data,
    ).toEqual([]);
    expect(
      (await c.db.from('notification_preferences').upsert({ user_id: b.id, email_alerts: true }))
        .error,
    ).not.toBeNull();
    // Sonraki çalıştırmalar için varsayılana döner.
    await b.db.from('notification_preferences').update({ email_alerts: true }).eq('user_id', b.id);
  });

  it('tercihin sahibi başka kişiye aktarılamaz', async () => {
    await b.db.from('notification_preferences').upsert({ user_id: b.id, email_alerts: true });
    expect(
      (await b.db.from('notification_preferences').update({ user_id: c.id }).eq('user_id', b.id))
        .error,
    ).not.toBeNull();
  });

  it('aile üyesi deneme sayısını değiştiremez (yalnızca "Gördüm")', async () => {
    expect(
      (
        await b.db
          .from('alert_deliveries')
          .update({ attempts: 1 } as never)
          .eq('caregiver_id', b.id)
      ).error,
    ).not.toBeNull();
  });

  it('görevin alıcı listesi oturumlu kullanıcıya kapalı (e-posta adresleri)', async () => {
    expect((await b.db.rpc('family_alert_recipients', { p_patient: a.id })).error?.code).toBe(
      '42501',
    );
  });
});
