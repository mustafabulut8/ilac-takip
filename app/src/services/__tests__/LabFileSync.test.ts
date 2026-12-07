import { makeLab, makeLabFile } from '@/test-utils/lab-fakes';

import { LabFileSync } from '../LabFileSync';
import type { LabStorageApi, StoredObject } from '../remote-ports';

/** Bellekteki kova: yol → yüklenme anı. */
class MemoryLabStorage implements LabStorageApi {
  objects = new Map<string, string>();
  uploads: string[] = [];
  failOn: string | null = null;
  failRemove = false;
  now = '2026-12-06T12:00:00.000Z';

  async upload(path: string, localUri: string, contentType: string) {
    if (this.failOn && path.includes(this.failOn)) throw new Error('ağ yok');
    this.uploads.push(`${path} <- ${localUri} (${contentType})`);
    this.objects.set(path, this.now);
  }
  async remove(paths: string[]) {
    if (this.failRemove) throw new Error('silinemedi');
    for (const path of paths) this.objects.delete(path);
  }
  async list(folder: string): Promise<StoredObject[]> {
    return [...this.objects]
      .filter(([path]) => path.startsWith(`${folder}/`))
      .map(([path, createdAt]) => ({ path, createdAt }));
  }
  async folders(ownerId: string) {
    const names = [...this.objects.keys()]
      .filter((path) => path.startsWith(`${ownerId}/`))
      .map((path) => path.split('/')[1] ?? '');
    return [...new Set(names)];
  }
  async signedUrl(path: string) {
    return `https://imzali/${path}`;
  }
}

const NOW = new Date('2026-12-06T12:00:00.000Z');
const local = { uriOf: (labId: string, fileName: string) => `file:///labs/${labId}/${fileName}` };

function setup() {
  const storage = new MemoryLabStorage();
  return { storage, sync: new LabFileSync(storage, local, () => NOW) };
}

const photo = makeLabFile('p1', {
  fileName: 'p1.jpg',
  thumbFile: 'p1-k.jpg',
  path: '',
  thumbPath: '',
});
const pdf = makeLabFile('d1', {
  kind: 'pdf',
  fileName: 'd1.pdf',
  thumbFile: '',
  path: '',
  thumbPath: '',
});

describe('LabFileSync.ensureUploaded (önce dosya, sonra satır)', () => {
  it('yolu olmayan sayfaları ve küçük resimleri yükler; yolları doldurulmuş tahlili döner', async () => {
    const { sync, storage } = setup();
    const lab = makeLab('a', { files: [photo, pdf] });
    const sent = await sync.ensureUploaded(lab, 'sahip');
    expect(storage.uploads).toEqual([
      'sahip/a/p1.jpg <- file:///labs/a/p1.jpg (image/jpeg)',
      'sahip/a/p1-k.jpg <- file:///labs/a/p1-k.jpg (image/jpeg)',
      'sahip/a/d1.pdf <- file:///labs/a/d1.pdf (application/pdf)',
    ]);
    expect(sent.files.map((file) => [file.path, file.thumbPath])).toEqual([
      ['sahip/a/p1.jpg', 'sahip/a/p1-k.jpg'],
      ['sahip/a/d1.pdf', ''],
    ]);
  });

  it('zaten yüklenmiş sayfa yeniden yüklenmez; değişiklik yoksa aynı nesne döner', async () => {
    const { sync, storage } = setup();
    const lab = makeLab('a', {
      files: [{ ...photo, path: 'sahip/a/p1.jpg', thumbPath: 'sahip/a/p1-k.jpg' }],
    });
    await expect(sync.ensureUploaded(lab, 'sahip')).resolves.toBe(lab);
    expect(storage.uploads).toEqual([]);
  });

  it('telafi: bir sayfa yüklenemezse bu denemede yüklenenler silinir ve hata fırlatılır', async () => {
    const { sync, storage } = setup();
    storage.failOn = 'd1';
    const lab = makeLab('a', { files: [photo, pdf] });
    await expect(sync.ensureUploaded(lab, 'sahip')).rejects.toThrow('ağ yok');
    expect([...storage.objects.keys()]).toEqual([]);
  });

  it('telafi silmesi de başarısız olursa asıl hata fırlatılır (yetimi süpürme temizler)', async () => {
    const { sync, storage } = setup();
    storage.failOn = 'd1';
    storage.failRemove = true;
    await expect(
      sync.ensureUploaded(makeLab('a', { files: [photo, pdf] }), 'sahip'),
    ).rejects.toThrow('ağ yok');
  });
});

describe('LabFileSync.removeStale (satırdan sonra)', () => {
  it('tahlilin klasöründe satırda olmayan dosyaları siler', async () => {
    const { sync, storage } = setup();
    for (const path of ['sahip/a/p1.jpg', 'sahip/a/p1-k.jpg', 'sahip/a/eski.jpg', 'sahip/b/x.jpg'])
      storage.objects.set(path, storage.now);
    const lab = makeLab('a', {
      files: [{ ...photo, path: 'sahip/a/p1.jpg', thumbPath: 'sahip/a/p1-k.jpg' }],
    });
    await sync.removeStale(lab, 'sahip');
    expect([...storage.objects.keys()].sort()).toEqual([
      'sahip/a/p1-k.jpg',
      'sahip/a/p1.jpg',
      'sahip/b/x.jpg',
    ]);
  });

  it('silinemezse hata fırlatmaz (kayda yazar)', async () => {
    const { sync, storage } = setup();
    storage.objects.set('sahip/a/eski.jpg', storage.now);
    storage.failRemove = true;
    await expect(sync.removeStale(makeLab('a'), 'sahip')).resolves.toBeUndefined();
  });
});

describe('LabFileSync.removeLab (tek tahlil silme)', () => {
  it('tahlilin bütün dosyaları kovadan silinir; başka tahlile dokunulmaz', async () => {
    const { sync, storage } = setup();
    for (const path of ['sahip/a/p1.jpg', 'sahip/a/p1-k.jpg', 'sahip/ab/x.jpg'])
      storage.objects.set(path, storage.now);
    await sync.removeLab('a', 'sahip');
    expect([...storage.objects.keys()]).toEqual(['sahip/ab/x.jpg']);
  });

  it('silinemezse hata fırlatmaz', async () => {
    const { sync, storage } = setup();
    storage.objects.set('sahip/a/p1.jpg', storage.now);
    storage.failRemove = true;
    await expect(sync.removeLab('a', 'sahip')).resolves.toBeUndefined();
  });
});

describe('LabFileSync.sweep (yetim dosyalar)', () => {
  it('satırı olmayan klasörlerde 24 saatten eski dosyalar silinir; yeniler ve canlı tahliller kalır', async () => {
    const { sync, storage } = setup();
    storage.objects.set('sahip/canli/p1.jpg', '2026-11-01T00:00:00.000Z');
    storage.objects.set('sahip/yetim/p1.jpg', '2026-12-05T11:59:00.000Z');
    storage.objects.set('sahip/yetim/p2.jpg', '2026-12-05T12:01:00.000Z');
    storage.objects.set('sahip/bilinmez/p1.jpg', null as unknown as string);
    const removed = await sync.sweep('sahip', new Set(['canli']));
    expect(removed).toBe(2);
    expect([...storage.objects.keys()].sort()).toEqual([
      'sahip/canli/p1.jpg',
      'sahip/yetim/p2.jpg',
    ]);
  });

  it('hata fırlatmaz; silinen sayısı 0 döner', async () => {
    const { sync, storage } = setup();
    storage.objects.set('sahip/yetim/p1.jpg', '2026-11-01T00:00:00.000Z');
    storage.failRemove = true;
    await expect(sync.sweep('sahip', new Set())).resolves.toBe(0);
  });
});

describe('LabFileSync.removeAll (rıza geri alma; ADR-042)', () => {
  it('sahibin bütün tahlil klasörlerini boşaltır; başkasınınkine dokunmaz', async () => {
    const { sync, storage } = setup();
    for (const path of ['sahip/a/p1.jpg', 'sahip/b/p2.pdf', 'baska/c/x.jpg'])
      storage.objects.set(path, storage.now);
    await sync.removeAll('sahip');
    expect([...storage.objects.keys()]).toEqual(['baska/c/x.jpg']);
  });

  it('silinemezse hata fırlatır (sunucu verisi de silinmesin)', async () => {
    const { sync, storage } = setup();
    storage.objects.set('sahip/a/p1.jpg', storage.now);
    storage.failRemove = true;
    await expect(sync.removeAll('sahip')).rejects.toThrow('silinemedi');
  });
});
