import { act, renderHook } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';

import { useLabPagePicker } from '../useLabPagePicker';

jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

const picker = jest.mocked(ImagePicker);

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
});
