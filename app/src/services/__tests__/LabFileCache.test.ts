import { LabFileCache, type CacheFolder } from '../LabFileCache';

const NOW = new Date('2026-12-07T12:00:00.000Z');
const HOUR = 60 * 60 * 1000;

class MemoryFolder implements CacheFolder {
  files = new Map<string, number | null>();
  failRemove = false;

  entries() {
    return [...this.files].map(([name, modifiedAt]) => ({ name, modifiedAt }));
  }
  remove(name: string) {
    if (this.failRemove) throw new Error('silinemedi');
    this.files.delete(name);
  }
  clear() {
    this.files.clear();
  }
}

function setup() {
  const folder = new MemoryFolder();
  folder.files.set('eski.jpg', NOW.getTime() - 25 * HOUR);
  folder.files.set('yeni.pdf', NOW.getTime() - 23 * HOUR);
  folder.files.set('zamansiz.jpg', null);
  return { folder, cache: new LabFileCache(folder, () => NOW) };
}

describe('LabFileCache (Paths.cache/labs; ADR-043)', () => {
  it('açılışta 24 saatten eski (ya da zamanı bilinmeyen) dosyaları siler', () => {
    const { folder, cache } = setup();
    expect(cache.removeExpired()).toBe(2);
    expect([...folder.files.keys()]).toEqual(['yeni.pdf']);
  });

  it('çıkışta ve hesap değişiminde hepsini siler', () => {
    const { folder, cache } = setup();
    cache.clear();
    expect(folder.files.size).toBe(0);
  });

  it('silme hatası uygulamayı durdurmaz', () => {
    const { folder, cache } = setup();
    folder.failRemove = true;
    expect(cache.removeExpired()).toBe(0);
    folder.clear = () => {
      throw new Error('silinemedi');
    };
    expect(() => cache.clear()).not.toThrow();
  });
});
