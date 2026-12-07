import { FakeLabFiles, makeLab, MemoryLabResults } from '@/test-utils/lab-fakes';

import { FamilyLabResultRepository } from '../FamilyLabResultRepository';

/** Sunucu deposunun sahtesi: kaydederken yolu doldurur. */
function serverRepository() {
  const inner = new MemoryLabResults();
  const save = inner.save.bind(inner);
  inner.save = async (lab) => {
    const uploaded = {
      ...lab,
      files: lab.files.map((file) => ({ ...file, path: `hasta/${lab.id}/${file.id}.jpg` })),
    };
    await save(uploaded);
    return uploaded;
  };
  return inner;
}

function setup() {
  const inner = serverRepository();
  const device = new FakeLabFiles();
  return { inner, device, repository: new FamilyLabResultRepository(inner, device) };
}

describe('FamilyLabResultRepository (aile telefonunda kopya kalmaz; ADR-043)', () => {
  it('yükleme bitince aile telefonundaki kopya silinir; dönen hâlde dosya adı boştur, yol doludur', async () => {
    const { device, repository } = setup();
    const saved = await repository.save(makeLab('a'));
    expect(device.removedLabs).toEqual(['a']);
    expect(saved?.files[0]).toMatchObject({ fileName: '', thumbFile: '', path: 'hasta/a/a-1.jpg' });
  });

  it('yükleme başarısızsa kopya silinmez (servis kendisi temizler) ve hata fırlatılır', async () => {
    const { inner, device, repository } = setup();
    inner.failSave = true;
    await expect(repository.save(makeLab('a'))).rejects.toThrow('yazma hatası');
    expect(device.removedLabs).toEqual([]);
  });

  it('okuma ve silme sunucu deposuna gider', async () => {
    const { inner, repository } = setup();
    await repository.save(makeLab('a'));
    expect((await repository.load()).items.map((lab) => lab.id)).toEqual(['a']);
    await repository.remove('a');
    expect(inner.items).toEqual([]);
  });

  it('telefondaki kopya silinemezse kayıt yine başarılı sayılır', async () => {
    const { device, repository } = setup();
    device.removeLab = () => {
      throw new Error('silinemedi');
    };
    await expect(repository.save(makeLab('a'))).resolves.toMatchObject({ id: 'a' });
  });
});
