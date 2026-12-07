import { SupabaseCareApi } from '../src/services/remote/SupabaseCareApi';
import { SupabaseMedicationRows } from '../src/services/remote/SupabaseMedicationRows';
import { CareService } from '../src/services/CareService';
import { LabFileSync } from '../src/services/LabFileSync';
import { RemoteLabResultRepository } from '../src/services/RemoteLabResultRepository';
import { SupabaseLabRows } from '../src/services/remote/SupabaseLabRows';
import { SupabaseLabStorage } from '../src/services/remote/SupabaseLabStorage';
import { makeLab, makeLabFile } from '../src/test-utils/lab-fakes';
import {
  newClient,
  signInAs,
  testMedication,
  TINY_JPEG,
  type Db,
  type TestUser,
  consentApiFor,
} from './clients';

/**
 * Hesap silme (ADR-037), gerçek sunucuda: Edge Function `hesabi-sil` taze oturumla
 * çağrılır. Her çalıştırmada tek kullanımlık hesap açılır ve silinir; e-posta adresi A test
 * hesabının adresinden `+sil<zaman>` ekiyle türetilir.
 */
const online = { isOnline: async () => true };
let a: TestUser;

// Diğer test dosyaları sonda A'nın rızasını geri alır ve dosyaların sırası sabit değildir;
// bu dosya davet kodu için gereken rızayı kendisi verir, sonda geri alır.
beforeAll(async () => {
  a = await signInAs('A', 'Test Hasta', 'standart');
  await consentApiFor(a.db).grant('rls-test');
});

afterAll(async () => {
  const consent = consentApiFor(a.db);
  await consent.removeOwnPhotos();
  await consent.withdraw();
});

async function throwawayAccount(role: 'standart' | 'aile') {
  // eslint-disable-next-line expo/no-dynamic-env-var
  const [local, domain] = (process.env.RLS_A_EMAIL ?? '').split('@');
  const email = `${local}+sil${Date.now()}${role}@${domain}`;
  const password = `Sil-${Date.now()}-x9`;
  const db = newClient();
  const { data, error } = await db.auth.signUp({
    email,
    password,
    options: { data: { ad: 'Silinecek Hesap', rol: role } },
  });
  if (!data.user || !data.session) throw new Error(`hesap açılamadı: ${error?.message}`);
  return { id: data.user.id, db, email, password };
}

async function deleteAccount(db: Db) {
  const { error } = await db.functions.invoke('hesabi-sil', { method: 'POST' });
  if (!error) return null;
  // Başarısızlıkta fonksiyonun hata kodu ("delete_failed" gibi) test çıktısında görünsün.
  const body = await (error.context as Response | undefined)?.json?.().catch(() => null);
  return (body as { error?: string } | null)?.error ?? error.message;
}

describe('hesap silme (Edge Function hesabi-sil)', () => {
  it('oturumsuz çağrı reddedilir', async () => {
    expect(await deleteAccount(newClient())).not.toBeNull();
  });

  it('hasta: rıza, ilaç ve doz kaydıyla birlikte silinir; bir daha giriş yapılamaz', async () => {
    const p = await throwawayAccount('standart');
    expect((await p.db.rpc('grant_health_consent', { p_text_version: 'test' })).error).toBeNull();
    const medication = testMedication(`sil-hasta-${Date.now()}`, p.id);
    expect((await p.db.from('medications').insert(medication)).error).toBeNull();
    expect(await deleteAccount(p.db)).toBeNull();

    const again = await newClient().auth.signInWithPassword({
      email: p.email,
      password: p.password,
    });
    expect(again.data.user).toBeNull();
  });

  it('hasta: tahlil dosyaları da lab-files kovasından silinir (ADR-042)', async () => {
    const p = await throwawayAccount('standart');
    expect((await p.db.rpc('grant_health_consent', { p_text_version: 'test' })).error).toBeNull();
    const storage = new SupabaseLabStorage(
      p.db,
      async () => TINY_JPEG.buffer.slice(0) as ArrayBuffer,
    );
    const files = new LabFileSync(
      storage,
      { uriOf: (lab, name) => `file:///${lab}/${name}` },
      () => new Date(),
    );
    const labs = new RemoteLabResultRepository(
      new SupabaseLabRows(p.db),
      p.id,
      () => new Date(),
      files,
    );
    const now = new Date().toISOString();
    const lab = makeLab(`sil-tahlil-${Date.now()}`, {
      files: [makeLabFile('p1', { sizeBytes: TINY_JPEG.byteLength })],
      takenOn: now.slice(0, 10),
      createdAt: now,
      updatedAt: now,
    });
    const saved = await labs.save(lab);
    const page = saved?.files[0]?.path ?? '';
    expect(page).toBe(`${p.id}/${lab.id}/p1.jpg`);
    // Kullanıcı silinince klasörü kimse listeleyemez; imzalı adres kullanıcıdan bağımsızdır.
    // Silmeden önce istenen adres CDN önbelleğinden süresi dolana kadar dönebilir (ADR-041,
    // bilinen kısıt); bu yüzden denetim, önce hiç istenmemiş adreslerle yapılır.
    const pageUrl = await storage.signedUrl(page, 300);
    const thumbUrl = await storage.signedUrl(`${p.id}/${lab.id}/p1-k.jpg`, 300);
    expect(await storage.list(`${p.id}/${lab.id}`)).toHaveLength(2);

    expect(await deleteAccount(p.db)).toBeNull();

    expect((await fetch(pageUrl)).status).toBe(400);
    expect((await fetch(thumbUrl)).status).toBe(400);
  });

  it('aile üyesi: yakınına eklediği ilaç kalır, ekleyen bilgisi boşalır', async () => {
    const f = await throwawayAccount('aile');
    const patient = new CareService(new SupabaseCareApi(a.db), online);
    const { code } = await patient.createInviteCode();
    await new CareService(new SupabaseCareApi(f.db), online).redeem({
      code,
      relationLabel: 'Annem',
    });
    const id = `rls-test-sil-aile-${Date.now()}`;
    const row = { ...testMedication('x', a.id), id, deleted_at: null };
    expect(await new SupabaseMedicationRows(f.db).write(row)).toBe(true);

    expect(await deleteAccount(f.db)).toBeNull();

    const { data } = await a.db.from('medications').select('id, created_by').eq('id', id);
    expect(data).toEqual([{ id, created_by: null }]);
    expect((await patient.links(a.id)).map((link) => link.personId)).not.toContain(f.id);
    await new SupabaseMedicationRows(a.db).softDelete(id, new Date().toISOString());
  });
});
