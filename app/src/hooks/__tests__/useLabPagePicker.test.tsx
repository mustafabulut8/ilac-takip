import { act, renderHook } from '@testing-library/react-native';
import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

import { useLabPagePicker } from '../useLabPagePicker';

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

jest.mock('expo-file-system', () => ({ File: { pickFileAsync: jest.fn() } }));

const picker = jest.mocked(ImagePicker);
const pickFile = jest.mocked(File.pickFileAsync);

function picked(...files: { uri: string; name: string; type: string }[]) {
  return { canceled: false, result: files } as never;
}

async function setup(room = 10) {
  const onPicked = jest.fn();
  const onError = jest.fn();
  const { result } = await renderHook(() => useLabPagePicker({ room, onPicked, onError }));
  return { result, onPicked, onError };
}

describe('useLabPagePicker', () => {
  it('kamerayla çekilen sayfa fotoğraf olarak eklenir', async () => {
    picker.requestCameraPermissionsAsync.mockResolvedValue({ granted: true } as never);
    picker.launchCameraAsync.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'kamera://1' }],
    } as never);
    const { result, onPicked } = await setup();
    await act(() => result.current.takePhoto());
    expect(onPicked).toHaveBeenCalledWith([{ uri: 'kamera://1', kind: 'image' }]);
  });

  it('kamera izni yoksa Türkçe mesaj', async () => {
    picker.requestCameraPermissionsAsync.mockResolvedValue({ granted: false } as never);
    const { result, onPicked, onError } = await setup();
    await act(() => result.current.takePhoto());
    expect(onPicked).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(
      'Kamera izni verilmedi. Galeriden seçebilir veya Ayarlar’dan izin verebilirsiniz.',
    );
  });

  it('galeriden birden çok seçim; kalan yer kadar seçilebilir; vazgeçilirse bir şey olmaz', async () => {
    picker.launchImageLibraryAsync.mockResolvedValue({
      canceled: false,
      assets: [{ uri: 'g1' }, { uri: 'g2' }],
    } as never);
    const { result, onPicked } = await setup(3);
    await act(() => result.current.pickPhotos());
    expect(picker.launchImageLibraryAsync).toHaveBeenCalledWith(
      expect.objectContaining({ allowsMultipleSelection: true, selectionLimit: 3 }),
    );
    expect(onPicked).toHaveBeenCalledWith([
      { uri: 'g1', kind: 'image' },
      { uri: 'g2', kind: 'image' },
    ]);

    picker.launchImageLibraryAsync.mockResolvedValue({ canceled: true, assets: null } as never);
    onPicked.mockClear();
    await act(() => result.current.pickPhotos());
    expect(onPicked).not.toHaveBeenCalled();
  });

  it('Dosya yükle: PDF ve resim seçilir, adı korunur; birden çok seçime izin verilir', async () => {
    pickFile.mockResolvedValue(
      picked(
        { uri: 'file:///sonuc.pdf', name: 'Sonuç.pdf', type: 'application/pdf' },
        { uri: 'file:///tarama.png', name: 'tarama.png', type: 'image/png' },
      ),
    );
    const { result, onPicked, onError } = await setup();
    await act(() => result.current.pickDocuments());
    expect(pickFile).toHaveBeenCalledWith({
      multipleFiles: true,
      mimeTypes: ['application/pdf', 'image/*'],
    });
    expect(onPicked).toHaveBeenCalledWith([
      { uri: 'file:///sonuc.pdf', kind: 'pdf', name: 'Sonuç.pdf' },
      { uri: 'file:///tarama.png', kind: 'image', name: 'tarama.png' },
    ]);
    expect(onError).not.toHaveBeenCalled();
  });

  it('desteklenmeyen dosya atlanır ve söylenir', async () => {
    pickFile.mockResolvedValue(
      picked(
        { uri: 'file:///a.docx', name: 'a.docx', type: 'application/msword' },
        { uri: 'file:///b.pdf', name: 'b.pdf', type: '' },
      ),
    );
    const { result, onPicked, onError } = await setup();
    await act(() => result.current.pickDocuments());
    expect(onPicked).toHaveBeenCalledWith([{ uri: 'file:///b.pdf', kind: 'pdf', name: 'b.pdf' }]);
    expect(onError).toHaveBeenCalledWith('Yalnızca fotoğraf ve PDF eklenebilir.');
  });

  it('yer kalandan fazlası eklenmez ve söylenir; vazgeçilirse bir şey olmaz', async () => {
    pickFile.mockResolvedValueOnce(
      picked(
        { uri: 'file:///1.pdf', name: '1.pdf', type: 'application/pdf' },
        { uri: 'file:///2.pdf', name: '2.pdf', type: 'application/pdf' },
      ),
    );
    const { result, onPicked, onError } = await setup(1);
    await act(() => result.current.pickDocuments());
    expect(onPicked).toHaveBeenCalledWith([{ uri: 'file:///1.pdf', kind: 'pdf', name: '1.pdf' }]);
    expect(onError).toHaveBeenCalledWith('Bir tahlile en fazla 10 sayfa eklenebilir.');

    pickFile.mockResolvedValueOnce({ canceled: true, result: null } as never);
    onPicked.mockClear();
    await act(() => result.current.pickDocuments());
    expect(onPicked).not.toHaveBeenCalled();
  });
});
