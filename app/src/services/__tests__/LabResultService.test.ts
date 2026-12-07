import { ValidationError } from '@/errors';
import type { LabResultDraft } from '@/models';
import { FakeLabFiles, makeLab, makeLabFile, MemoryLabResults } from '@/test-utils/lab-fakes';

import { LabResultService } from '../LabResultService';

const NOW = new Date(2026, 11, 6, 15, 0);
const MB = 1024 * 1024;

function setup(author: string | null = null) {
  const repository = new MemoryLabResults();
  const files = new FakeLabFiles();
  let next = 0;
  const service = new LabResultService(repository, files, () => NOW, {
    newId: () => `id${++next}`,
    author,
  });
  return { repository, files, service };
}

const draft: LabResultDraft = {
  title: ' Hemogram ',
  kinds: ['kan'],
  takenOn: '2026-12-05',
  place: ' Şehir Hastanesi ',
  note: '',
};

describe('LabResultService.add', () => {
  it('dosyaları kaydeder, tahlili ekler ve yeni listeyi döner', async () => {
    const { repository, files, service } = setup();
    const result = await service.add([], draft, [
      { uri: 'kamera://1', kind: 'image' },
      { uri: 'dosya://rapor.pdf', kind: 'pdf', name: 'rapor.pdf' },
    ]);

    expect(result.lab).toEqual({
      id: 'id1',
      title: 'Hemogram',
      kinds: ['kan'],
      takenOn: '2026-12-05',
      place: 'Şehir Hastanesi',
      note: '',
      files: [
        makeLabFile('id2', { fileName: 'id2.jpg', thumbFile: 'id2-k.jpg' }),
        makeLabFile('id3', {
          kind: 'pdf',
          fileName: 'id3.pdf',
          thumbFile: '',
          displayName: 'rapor.pdf',
        }),
      ],
      createdBy: null,
      createdAt: NOW.toISOString(),
      updatedAt: NOW.toISOString(),
    });
    expect(result.labs).toEqual([result.lab]);
    expect(repository.items).toEqual([result.lab]);
    expect(files.saved).toEqual(['id1/id2.jpg', 'id1/id3.pdf']);
  });

  it('başlık boşsa türden ve tarihten önerilir', async () => {
    const { service } = setup();
    const { lab } = await service.add([], { ...draft, title: '  ', kinds: ['idrar'] }, [
      { uri: 'a', kind: 'image' },
    ]);
    expect(lab.title).toBe('İdrar tahlili – 5 Aralık 2026');
  });

  it('aile eklediğinde ekleyen kişi yazılır', async () => {
    const { service } = setup('aile-1');
    const { lab } = await service.add([], draft, [{ uri: 'a', kind: 'image' }]);
    expect(lab.createdBy).toBe('aile-1');
  });

  it('geçersiz bilgi veya dosya sayısında hiçbir dosya kaydedilmez', async () => {
    const { files, service } = setup();
    await expect(
      service.add([], { ...draft, takenOn: '2026-12-07' }, [{ uri: 'a', kind: 'image' }]),
    ).rejects.toMatchObject({ fields: { takenOn: 'Tahlil tarihi bugünden sonra olamaz.' } });
    await expect(service.add([], draft, [])).rejects.toMatchObject({
      fields: { files: 'Lütfen en az bir sayfa ekleyin.' },
    });
    const eleven = Array.from({ length: 11 }, (_, index) => ({
      uri: `${index}`,
      kind: 'image' as const,
    }));
    await expect(service.add([], draft, eleven)).rejects.toBeInstanceOf(ValidationError);
    expect(files.saved).toEqual([]);
  });

  it('10 MB’tan büyük dosya reddedilir; kaydedilen dosyalar silinir', async () => {
    const { repository, files, service } = setup();
    files.sizes = { buyuk: 10 * MB + 1 };
    await expect(
      service.add([], draft, [
        { uri: 'kucuk', kind: 'image' },
        { uri: 'buyuk', kind: 'pdf' },
      ]),
    ).rejects.toMatchObject({ fields: { files: 'Dosya çok büyük. En fazla 10 MB olabilir.' } });
    expect(files.removedLabs).toEqual(['id1']);
    expect(repository.items).toEqual([]);
  });

  it('kota dolunca ve 200 tahlilde reddedilir', async () => {
    const { files, service } = setup();
    files.sizes = { a: 8 * MB };
    const full = [makeLab('eski', { files: [makeLabFile('x', { sizeBytes: 95 * MB })] })];
    await expect(service.add(full, draft, [{ uri: 'a', kind: 'image' }])).rejects.toMatchObject({
      fields: { files: 'Tahlil alanınız doldu. Eski tahlillerden bazılarını silebilirsiniz.' },
    });
    const many = Array.from({ length: 200 }, (_, index) => makeLab(`l${index}`));
    await expect(service.add(many, draft, [{ uri: 'b', kind: 'image' }])).rejects.toMatchObject({
      fields: {
        files: 'En fazla 200 tahlil saklanabilir. Eski tahlillerden bazılarını silebilirsiniz.',
      },
    });
  });

  it('dosya işlenemez veya kayıt yazılamazsa yarım kalan dosyalar silinir', async () => {
    const { repository, files, service } = setup();
    files.failOn = 'b';
    await expect(
      service.add([], draft, [
        { uri: 'a', kind: 'image' },
        { uri: 'b', kind: 'image' },
      ]),
    ).rejects.toThrow('dosya hatası');
    expect(files.removedLabs).toEqual(['id1']);

    files.failOn = null;
    repository.failSave = true;
    await expect(service.add([], draft, [{ uri: 'a', kind: 'image' }])).rejects.toThrow();
    expect(files.removedLabs).toHaveLength(2);
  });
});

describe('LabResultService değişiklikler', () => {
  const existing = makeLab('lab', {
    files: [makeLabFile('s1'), makeLabFile('s2'), makeLabFile('s3')],
  });

  it('bilgileri günceller, dosyalara dokunmaz', async () => {
    const { repository, service } = setup();
    const labs = await service.update([existing], 'lab', { ...draft, note: 'Doktora götür' });
    expect(labs[0]).toMatchObject({
      title: 'Hemogram',
      note: 'Doktora götür',
      files: existing.files,
      updatedAt: NOW.toISOString(),
    });
    expect(repository.items).toEqual(labs);
  });

  it('sayfa ekler; toplam 10’u geçemez', async () => {
    const { service } = setup();
    const labs = await service.addFiles([existing], 'lab', [{ uri: 'yeni', kind: 'image' }]);
    expect(labs[0]?.files.map((file) => file.id)).toEqual(['s1', 's2', 's3', 'id1']);
    const nine = Array.from({ length: 8 }, (_, index) => ({
      uri: `${index}`,
      kind: 'image' as const,
    }));
    await expect(service.addFiles([existing], 'lab', nine)).rejects.toMatchObject({
      fields: { files: 'Bir tahlile en fazla 10 sayfa eklenebilir.' },
    });
  });

  it('sayfa eklenip kayıt yazılamazsa yeni dosyalar silinir, tahlil olduğu gibi kalır', async () => {
    const { repository, files, service } = setup();
    repository.failSave = true;
    await expect(
      service.addFiles([existing], 'lab', [{ uri: 'yeni', kind: 'image' }]),
    ).rejects.toThrow('yazma hatası');
    expect(files.removed).toEqual(['lab/id1.jpg', 'lab/id1-k.jpg']);
    expect(files.removedLabs).toEqual([]);
  });

  it('sayfayı siler ve dosyasını kaldırır; son sayfa silinemez', async () => {
    const { files, service } = setup();
    const labs = await service.removeFile([existing], 'lab', 's2');
    expect(labs[0]?.files.map((file) => file.id)).toEqual(['s1', 's3']);
    expect(files.removed).toEqual(['lab/s2.jpg', 'lab/s2-k.jpg']);

    const single = makeLab('tek');
    await expect(service.removeFile([single], 'tek', 'tek-1')).rejects.toMatchObject({
      fields: { files: 'Son sayfa silinemez. Tahlilin tamamını silebilirsiniz.' },
    });
  });

  it('sayfayı yukarı ve aşağı taşır; uçta değişiklik olmaz', async () => {
    const { service } = setup();
    const up = await service.moveFile([existing], 'lab', 's3', -1);
    expect(up[0]?.files.map((file) => file.id)).toEqual(['s1', 's3', 's2']);
    const same = await service.moveFile([existing], 'lab', 's1', -1);
    expect(same).toEqual([existing]);
  });

  it('tahlili ve bütün dosyalarını siler', async () => {
    const { repository, files, service } = setup();
    repository.items = [existing, makeLab('diger')];
    const labs = await service.remove(repository.items, 'lab');
    expect(labs.map((lab) => lab.id)).toEqual(['diger']);
    expect(repository.items.map((lab) => lab.id)).toEqual(['diger']);
    expect(files.removedLabs).toEqual(['lab']);
  });

  it('olmayan tahlilde değişiklik yapılmaz', async () => {
    const { service } = setup();
    await expect(service.update([], 'yok', draft)).rejects.toMatchObject({
      userMessage: 'Bu tahlil bulunamadı. Silinmiş olabilir.',
    });
  });
});

describe('LabResultService: deponun kaydettiği hâl (aile tarafı; ADR-043)', () => {
  /** Sunucu deposu gibi: kaydederken yolları doldurur, telefondaki dosya adlarını boşaltır. */
  function uploadingSetup() {
    const env = setup('aile');
    const uploaded = (lab: ReturnType<typeof makeLab>) => ({
      ...lab,
      files: lab.files.map((file) => ({
        ...file,
        path: `hasta/${lab.id}/${file.fileName}`,
        fileName: '',
        thumbFile: '',
      })),
    });
    const save = env.repository.save.bind(env.repository);
    env.repository.save = async (lab) => {
      await save(uploaded(lab));
      return uploaded(lab);
    };
    return env;
  }

  it('ekleme: dönen tahlil ve liste deponun kaydettiği hâldir', async () => {
    const { service } = uploadingSetup();
    const result = await service.add([], draft, [{ uri: 'kamera://1', kind: 'image' }]);
    expect(result.lab.files[0]).toMatchObject({ path: 'hasta/id1/id2.jpg', fileName: '' });
    expect(result.labs).toEqual([result.lab]);
  });

  it('değişiklik: listeye deponun kaydettiği hâl yazılır', async () => {
    const { service } = uploadingSetup();
    const { labs } = await service.add([], draft, [{ uri: 'kamera://1', kind: 'image' }]);
    const next = await service.update(labs, 'id1', { ...draft, title: 'Yeni' });
    expect(next[0]).toMatchObject({
      title: 'Yeni',
      files: [expect.objectContaining({ fileName: '' })],
    });
  });
});
