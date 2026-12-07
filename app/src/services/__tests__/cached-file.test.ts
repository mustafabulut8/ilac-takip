import { ExpoCacheFolder } from '../cached-file';

/** Bellekte dosya sistemi: yol → değişiklik anı; klasörler ayrı tutulur. */
const mockFiles = new Map<string, number>();
const mockDirs = new Set<string>();

jest.mock('expo-file-system', () => {
  const join = (parts: unknown[]) =>
    parts
      .map((part) => (typeof part === 'string' ? part : (part as { uri: string }).uri))
      .join('/');
  class File {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = join(parts);
    }
    get name() {
      return this.uri.split('/').pop() ?? '';
    }
    get exists() {
      return mockFiles.has(this.uri);
    }
    info() {
      return { modificationTime: mockFiles.get(this.uri) };
    }
    delete() {
      mockFiles.delete(this.uri);
    }
  }
  class Directory {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = join(parts);
    }
    get name() {
      return this.uri.split('/').pop() ?? '';
    }
    get exists() {
      return mockDirs.has(this.uri);
    }
    list() {
      const prefix = `${this.uri}/`;
      const direct = (path: string) =>
        path.startsWith(prefix) && !path.slice(prefix.length).includes('/');
      return [
        ...[...mockFiles.keys()].filter(direct).map((path) => new File(path)),
        ...[...mockDirs].filter(direct).map((path) => new Directory(path)),
      ];
    }
    delete() {
      for (const path of [...mockFiles.keys()])
        if (path.startsWith(`${this.uri}/`)) mockFiles.delete(path);
      for (const path of [...mockDirs])
        if (path === this.uri || path.startsWith(`${this.uri}/`)) mockDirs.delete(path);
    }
  }
  return { Directory, File, Paths: { cache: { uri: 'cache' } } };
});

beforeEach(() => {
  mockFiles.clear();
  mockDirs.clear();
});

describe('ExpoCacheFolder (Paths.cache/labs; ADR-043)', () => {
  it('klasör yoksa boş liste; silmeler hata vermez', () => {
    const folder = new ExpoCacheFolder();
    expect(folder.entries()).toEqual([]);
    expect(() => folder.clear()).not.toThrow();
    expect(() => folder.remove('yok.jpg')).not.toThrow();
  });

  it('dosyaları değişiklik anıyla listeler, tek dosyayı ve alt klasörü siler, hepsini temizler', () => {
    mockDirs.add('cache/labs');
    mockDirs.add('cache/labs/eski');
    mockFiles.set('cache/labs/p1.jpg', 1000);
    mockFiles.set('cache/labs/eski/x.jpg', 5);
    mockFiles.set('cache/baska.jpg', 1);
    const folder = new ExpoCacheFolder();
    expect(folder.entries()).toEqual([
      { name: 'p1.jpg', modifiedAt: 1000 },
      { name: 'eski', modifiedAt: null },
    ]);
    folder.remove('eski');
    folder.remove('p1.jpg');
    expect([...mockFiles.keys()]).toEqual(['cache/baska.jpg']);
    mockFiles.set('cache/labs/p2.jpg', 1);
    folder.clear();
    expect([...mockFiles.keys()]).toEqual(['cache/baska.jpg']);
    expect(mockDirs.size).toBe(0);
  });
});
