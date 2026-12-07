import { StaleLabWriteError } from '@/errors';
import { FakeLabRows, makeLab, makeLabFile } from '@/test-utils/lab-fakes';
import { toLabRow } from '@/validation/lab-rows';

import { RemoteLabResultRepository } from '../RemoteLabResultRepository';

const OWNER = 'sahip';
const NOW = new Date('2026-12-07T09:00:00.000Z');
const uploaded = makeLabFile('a-1', { path: 'sahip/a/a-1.jpg', thumbPath: 'sahip/a/a-1-k.jpg' });

/** LabFileSync'in sahtesi: yolları doldurur, çağrıları kaydeder. */
function fakeFiles() {
  const calls: string[] = [];
  return {
    calls,
    ensureUploaded: jest.fn(async (lab: ReturnType<typeof makeLab>) => {
      calls.push(`yükle ${lab.id}`);
      return {
        ...lab,
        files: lab.files.map((file) => ({ ...file, path: `sahip/${lab.id}/${file.id}.jpg` })),
      };
    }),
    removeStale: jest.fn(async (lab: ReturnType<typeof makeLab>) => {
      calls.push(`temizle ${lab.id}`);
    }),
    removeLab: jest.fn(async (labId: string) => {
      calls.push(`klasörü sil ${labId}`);
    }),
  };
}

function setup() {
  const rows = new FakeLabRows();
  const files = fakeFiles();
  const repository = new RemoteLabResultRepository(rows, OWNER, () => NOW, files);
  return { rows, files, repository };
}

describe('RemoteLabResultRepository (ADR-041)', () => {
  it('önce dosyalar yüklenir, sonra satır yazılır, sonra eski dosyalar temizlenir', async () => {
    const { rows, files, repository } = setup();
    const saved = await repository.save(makeLab('a'));
    expect(files.calls).toEqual(['yükle a', 'temizle a']);
    expect(saved?.files[0]?.path).toBe('sahip/a/a-1.jpg');
    expect(rows.rows.get('a')).toMatchObject({
      owner_id: OWNER,
      files: [expect.objectContaining({ path: 'sahip/a/a-1.jpg' })],
    });
  });

  it('dosya yüklenemezse satır yazılmaz', async () => {
    const { rows, files, repository } = setup();
    files.ensureUploaded.mockRejectedValueOnce(new Error('ağ yok'));
    await expect(repository.save(makeLab('a'))).rejects.toThrow('ağ yok');
    expect(rows.rows.size).toBe(0);
  });

  it('silinmemiş tahlilleri okur; bozuk satır atlanır ve uyarı verir', async () => {
    const { rows, repository } = setup();
    rows.familyWrite({
      ...toLabRow(makeLab('a', { files: [uploaded] }), OWNER),
      created_by: 'aile',
    });
    rows.familyWrite({ id: 'bozuk', owner_id: OWNER, deleted_at: null });
    const loaded = await repository.load();
    expect(loaded.items.map((lab) => [lab.id, lab.createdBy])).toEqual([['a', 'aile']]);
    expect(loaded.warnings).toEqual(['Sunucudaki 1 tahlil okunamadı.']);
  });

  it('eski sürüm atlanırsa güncel hâliyle StaleLabWriteError fırlatır', async () => {
    const { rows, repository } = setup();
    const newer = makeLab('a', {
      title: 'Aile düzeltti',
      files: [uploaded],
      updatedAt: '2026-12-05T00:00:00.000Z',
    });
    rows.familyWrite(toLabRow(newer, OWNER));
    const error = await repository.save(makeLab('a')).catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(StaleLabWriteError);
    expect((error as StaleLabWriteError).current?.title).toBe('Aile düzeltti');
  });

  it('silme: satır deleted_at ile silinir, ardından tahlilin klasörü kovadan silinir', async () => {
    const { rows, files, repository } = setup();
    await repository.save(makeLab('a'));
    await repository.remove('a', '2026-12-07T08:00:00.000Z');
    expect(rows.rows.get('a')).toMatchObject({ deleted_at: '2026-12-07T08:00:00.000Z', files: [] });
    expect(files.calls.at(-1)).toBe('klasörü sil a');
    expect((await repository.load()).items).toEqual([]);
  });

  it('sunucuda hiç olmayan tahlilin silinmesi güncel hâl olmadan bildirilir', async () => {
    const { repository } = setup();
    const error = await repository.remove('yok').catch((caught: unknown) => caught);
    expect(error).toBeInstanceOf(StaleLabWriteError);
    expect((error as StaleLabWriteError).current).toBeNull();
  });

  it('dosya eşitleyicisi verilmezse (aile tarafı testleri) yalnızca satır yazılır', async () => {
    const rows = new FakeLabRows();
    const repository = new RemoteLabResultRepository(rows, OWNER, () => NOW);
    await repository.save(makeLab('a', { files: [uploaded] }));
    expect(rows.rows.get('a')).toMatchObject({ title: 'Tahlil a' });
  });
});
