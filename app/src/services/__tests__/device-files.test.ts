import { File } from 'expo-file-system';
import * as Sharing from 'expo-sharing';

import { AppError } from '@/errors';

import { FileSharer } from '../FileSharer';
import { SystemFileViewer } from '../SystemFileViewer';

const mockDownloads: string[] = [];
const mockPreviews: { uri: string; options: unknown }[] = [];
let mockCanPreview = true;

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
    exists = false;
    create = jest.fn();
  }
  class File {
    uri: string;
    constructor(...parts: unknown[]) {
      this.uri = join(parts);
    }
    async base64() {
      return `b64(${this.uri})`;
    }
    static downloadFileAsync = jest.fn(async (url: string, target: File) => {
      mockDownloads.push(`${url} -> ${target.uri}`);
      return target;
    });
    static canPreview = jest.fn(async () => mockCanPreview);
    static preview = jest.fn(async (file: File, options: unknown) => {
      mockPreviews.push({ uri: file.uri, options });
    });
  }
  return { Directory, File, Paths: { cache: { uri: 'cache' } } };
});
jest.mock('expo-sharing', () => ({
  isAvailableAsync: jest.fn(async () => true),
  shareAsync: jest.fn(async () => undefined),
}));

const pdf = {
  uri: 'file:///doc/labs/a/d1.pdf',
  mimeType: 'application/pdf',
  title: 'Hemogram',
  fileName: 'd1.pdf',
};

beforeEach(() => {
  mockDownloads.length = 0;
  mockPreviews.length = 0;
  mockCanPreview = true;
  jest.clearAllMocks();
});

describe('SystemFileViewer (File.preview)', () => {
  it('telefondaki dosyayı başlık ve türüyle önizlemede açar', async () => {
    await new SystemFileViewer().open(pdf);
    expect(mockDownloads).toEqual([]);
    expect(mockPreviews).toEqual([
      {
        uri: 'file:///doc/labs/a/d1.pdf',
        options: { title: 'Hemogram', mimeType: 'application/pdf' },
      },
    ]);
  });

  it('sunucudaki dosyayı önce önbelleğe indirir', async () => {
    await new SystemFileViewer().open({ ...pdf, uri: 'https://x.supabase.co/imzali?token=1' });
    expect(mockDownloads).toEqual(['https://x.supabase.co/imzali?token=1 -> cache/tahlil/d1.pdf']);
    expect(mockPreviews[0]?.uri).toBe('cache/tahlil/d1.pdf');
    expect(File.downloadFileAsync).toHaveBeenCalledWith(expect.any(String), expect.anything(), {
      idempotent: true,
    });
  });

  it('açabilecek uygulama yoksa Türkçe hata verir', async () => {
    mockCanPreview = false;
    const opening = new SystemFileViewer().open(pdf);
    await expect(opening).rejects.toThrow(AppError);
    await expect(new SystemFileViewer().open(pdf)).rejects.toMatchObject({
      userMessage:
        'Bu dosyayı açabilecek bir uygulama bulunamadı. "Paylaş" ile başka bir uygulamada açabilirsiniz.',
    });
    expect(mockPreviews).toEqual([]);
  });

  it('indirme başarısızsa internet mesajı verir', async () => {
    jest.mocked(File.downloadFileAsync).mockRejectedValueOnce(new Error('ağ yok'));
    await expect(new SystemFileViewer().open({ ...pdf, uri: 'https://x/y' })).rejects.toMatchObject(
      {
        userMessage: 'Dosya indirilemedi. İnternet bağlantınızı kontrol edip tekrar deneyin.',
      },
    );
  });
});

describe('FileSharer', () => {
  it('dosyayı türüyle paylaşma penceresine verir', async () => {
    await new FileSharer().shareFile(pdf);
    expect(Sharing.shareAsync).toHaveBeenCalledWith('file:///doc/labs/a/d1.pdf', {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: 'Hemogram',
    });
  });

  it('fotoğrafta JPEG türü verilir; sunucudaysa önce indirilir', async () => {
    await new FileSharer().shareFile({
      uri: 'https://x/p1',
      mimeType: 'image/jpeg',
      title: 'Hemogram, 1. sayfa',
      fileName: 'p1.jpg',
    });
    expect(Sharing.shareAsync).toHaveBeenCalledWith('cache/tahlil/p1.jpg', {
      mimeType: 'image/jpeg',
      UTI: 'public.jpeg',
      dialogTitle: 'Hemogram, 1. sayfa',
    });
  });

  it('paylaşma yoksa Türkçe hata verir', async () => {
    jest.mocked(Sharing.isAvailableAsync).mockResolvedValueOnce(false);
    await expect(new FileSharer().shareFile(pdf)).rejects.toMatchObject({
      userMessage: 'Bu telefonda paylaşma açılamıyor.',
    });
  });

  it('fotoğrafı PDF’e gömmek için data adresine çevirir', async () => {
    await expect(new FileSharer().dataUriOf('file:///doc/labs/a/p1.jpg')).resolves.toBe(
      'data:image/jpeg;base64,b64(file:///doc/labs/a/p1.jpg)',
    );
    await expect(new FileSharer().dataUriOf('https://x/p2')).resolves.toMatch(
      /^data:image\/jpeg;base64,b64\(cache\/tahlil\//,
    );
  });
});
