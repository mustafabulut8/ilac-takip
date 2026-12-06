import { LabFileDevice } from '../LabFileDevice';

/** Bellekteki dosya sistemi: yol → boyut. */
const mockDisk = new Map<string, number>();
const mockRemovedDirs: string[] = [];

jest.mock('expo-file-system', () => {
  const join = (parts: unknown[]) =>
    parts
      .map((part) => (typeof part === 'string' ? part : (part as { uri: string }).uri))
      .join('/');
  class Directory {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = join(parts);
    }
    create() {}
    get exists() {
      return [...mockDisk.keys()].some((path) => path.startsWith(`${this.uri}/`));
    }
    delete() {
      mockRemovedDirs.push(this.uri);
      for (const path of [...mockDisk.keys()])
        if (path.startsWith(`${this.uri}/`)) mockDisk.delete(path);
    }
  }
  class File {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = join(parts);
    }
    get exists() {
      return mockDisk.has(this.uri);
    }
    get size() {
      return mockDisk.get(this.uri) ?? 0;
    }
    async copy(target: File) {
      mockDisk.set(target.uri, mockDisk.get(this.uri) ?? 0);
    }
    async move(target: File) {
      mockDisk.set(target.uri, mockDisk.get(this.uri) ?? 0);
      mockDisk.delete(this.uri);
    }
    delete() {
      mockDisk.delete(this.uri);
    }
  }
  return { Directory, File, Paths: { document: { uri: 'doc' } } };
});

const mockResizes: unknown[] = [];
jest.mock('expo-image-manipulator', () => {
  let counter = 0;
  const image = (width: number, height: number) => ({
    width,
    height,
    saveAsync: async (options: { compress: number }) => {
      counter += 1;
      const uri = `tmp/${counter}`;
      mockDisk.set(uri, Math.round(width * options.compress));
      return { uri };
    },
  });
  return {
    SaveFormat: { JPEG: 'jpeg' },
    ImageManipulator: {
      manipulate: () => ({
        renderAsync: async () => image(4032, 3024),
        resize: (size: { width?: number }) => {
          mockResizes.push(size);
          return { renderAsync: async () => image(size.width ?? 0, 0) };
        },
      }),
    },
  };
});

beforeEach(() => {
  mockDisk.clear();
  mockRemovedDirs.length = 0;
  mockResizes.length = 0;
});

describe('LabFileDevice', () => {
  it('fotoğrafı 2048 ve küçük resmi 320 piksele küçültüp tahlil klasörüne yazar', async () => {
    const device = new LabFileDevice();
    const saved = await device.saveImage('kamera://1', 'lab', 'f1');
    expect(mockResizes).toEqual([{ width: 2048 }, { width: 320 }]);
    expect(saved).toEqual({
      fileName: 'f1.jpg',
      thumbFile: 'f1-k.jpg',
      sizeBytes: Math.round(2048 * 0.75),
    });
    expect([...mockDisk.keys()].sort()).toEqual(['doc/labs/lab/f1-k.jpg', 'doc/labs/lab/f1.jpg']);
    expect(device.uriOf('lab', 'f1.jpg')).toBe('doc/labs/lab/f1.jpg');
    expect(device.has('lab', 'f1.jpg')).toBe(true);
    expect(device.has('lab', '')).toBe(false);
  });

  it('PDF olduğu gibi kopyalanır; boyutu kopyanınkidir', async () => {
    mockDisk.set('secilen.pdf', 3_000_000);
    const saved = await new LabFileDevice().savePdf('secilen.pdf', 'lab', 'f2');
    expect(saved).toEqual({ fileName: 'f2.pdf', thumbFile: '', sizeBytes: 3_000_000 });
    expect(mockDisk.has('secilen.pdf')).toBe(true);
  });

  it('dosya ve klasör silinir; olmayan dosya hata vermez', () => {
    mockDisk.set('doc/labs/lab/a.jpg', 1);
    mockDisk.set('doc/labs/lab/a-k.jpg', 1);
    const device = new LabFileDevice();
    device.removeFiles('lab', ['a.jpg', '', 'yok.jpg']);
    expect([...mockDisk.keys()]).toEqual(['doc/labs/lab/a-k.jpg']);
    device.removeLab('lab');
    device.removeLab('bos');
    expect(mockRemovedDirs).toEqual(['doc/labs/lab']);
    expect(mockDisk.size).toBe(0);
  });
});
