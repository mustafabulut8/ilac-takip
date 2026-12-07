import { StorageError } from '@/errors';
import type { LabResult } from '@/models';
import { MemoryKeyValueStore } from '@/test-utils/fakes';

import { LocalLabResultRepository } from '../local/LocalLabResultRepository';

const now = () => new Date(Date.UTC(2026, 11, 6, 12));

function lab(id: string): LabResult {
  return {
    id,
    title: `Tahlil ${id}`,
    kinds: ['kan'],
    takenOn: '2026-12-01',
    place: '',
    note: '',
    files: [
      {
        id: `${id}-1`,
        kind: 'image',
        fileName: `${id}-1.jpg`,
        thumbFile: `${id}-1-k.jpg`,
        path: '',
        thumbPath: '',
        sizeBytes: 1000,
        displayName: '',
      },
    ],
    createdBy: null,
    createdAt: '2026-12-01T09:00:00.000Z',
    updatedAt: '2026-12-01T09:00:00.000Z',
  };
}

describe('LocalLabResultRepository (labResults anahtarı)', () => {
  it('boş depoda liste boş; kaydedilen tahlil okunur, aynı kimlik değiştirilir', async () => {
    const store = new MemoryKeyValueStore();
    const repository = new LocalLabResultRepository(store, now);
    expect(await repository.load()).toEqual({ items: [], warnings: [] });

    await repository.save(lab('a'));
    await repository.save(lab('b'));
    await repository.save({ ...lab('a'), title: 'Hemogram' });

    expect((await repository.load()).items.map((item) => [item.id, item.title])).toEqual([
      ['a', 'Hemogram'],
      ['b', 'Tahlil b'],
    ]);
    expect(JSON.parse(store.data.get('labResults') ?? '[]')).toHaveLength(2);
  });

  it('silinen tahlil listeden çıkar', async () => {
    const repository = new LocalLabResultRepository(new MemoryKeyValueStore(), now);
    await repository.save(lab('a'));
    await repository.save(lab('b'));
    await repository.remove('a');
    expect((await repository.load()).items.map((item) => item.id)).toEqual(['b']);
  });

  it('bozuk JSON yedeklenir, uyarı verilir, üzerine yazılmaz', async () => {
    const store = new MemoryKeyValueStore({ labResults: '{bozuk' });
    const repository = new LocalLabResultRepository(store, now);
    const loaded = await repository.load();
    expect(loaded.items).toEqual([]);
    expect(loaded.warnings).toEqual(['Kayıtlı tahlilleriniz okunamadı. Bozuk veri yedeklendi.']);
    expect(store.data.get(`labResults.yedek-${now().getTime()}`)).toBe('{bozuk');
  });

  it('kullanılamayan kayıt atlanır, ham veri yedeklenir', async () => {
    const store = new MemoryKeyValueStore({
      labResults: JSON.stringify([lab('a'), { id: 'b' }]),
    });
    const loaded = await new LocalLabResultRepository(store, now).load();
    expect(loaded.items.map((item) => item.id)).toEqual(['a']);
    expect(loaded.warnings).toEqual(['Kayıtlı 1 tahlil okunamadı. Bozuk veri yedeklendi.']);
    expect(store.data.has(`labResults.yedek-${now().getTime()}`)).toBe(true);
  });

  it('okuma başarısızsa yazma kapanır; bilinmeyen verinin üzerine yazılmaz', async () => {
    const store = new MemoryKeyValueStore({ labResults: JSON.stringify([lab('a')]) });
    store.failReads = true;
    const repository = new LocalLabResultRepository(store, now);
    await expect(repository.load()).rejects.toBeInstanceOf(StorageError);
    await expect(repository.save(lab('b'))).rejects.toBeInstanceOf(StorageError);
    store.failReads = false;
    expect(JSON.parse(store.data.get('labResults') ?? '[]')).toHaveLength(1);
  });

  it('yazma hatası Türkçe mesajlı StorageError olur', async () => {
    const store = new MemoryKeyValueStore();
    store.failWrites = true;
    await expect(new LocalLabResultRepository(store, now).save(lab('a'))).rejects.toMatchObject({
      userMessage: 'Tahlil telefona kaydedilemedi. Lütfen tekrar deneyin.',
    });
  });
});
