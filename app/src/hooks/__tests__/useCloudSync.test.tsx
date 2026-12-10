import { renderHook } from '@testing-library/react-native';
import { AppState } from 'react-native';

import { useCloudSync } from '../useCloudSync';

const mockRun = jest.fn().mockResolvedValue(undefined);
const mockRequestRun = jest.fn();
const mockRecheck = jest.fn().mockResolvedValue(true);
let mockReconnect: () => void = () => {};
const mockStopListening = jest.fn();

jest.mock('@/services', () => ({
  syncService: { run: () => mockRun(), requestRun: () => mockRequestRun() },
  connectivity: {
    recheck: () => mockRecheck(),
    onReconnect: (listener: () => void) => {
      mockReconnect = listener;
      return mockStopListening;
    },
  },
}));

describe('useCloudSync', () => {
  beforeEach(() => jest.clearAllMocks());

  it('öne gelince bağlantıyı yeniden okur ve eşitler; ayrılınca dinlemeyi bırakır', async () => {
    let onAppState: (state: string) => void = () => {};
    const remove = jest.fn();
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_type, listener) => {
      onAppState = listener as (state: string) => void;
      return { remove };
    });

    const { unmount } = await renderHook(() => useCloudSync());
    onAppState('background');
    expect(mockRun).not.toHaveBeenCalled();
    expect(mockRecheck).not.toHaveBeenCalled();
    onAppState('active');
    expect(mockRecheck).toHaveBeenCalledTimes(1);
    expect(mockRun).toHaveBeenCalledTimes(1);

    await unmount();
    expect(remove).toHaveBeenCalled();
    expect(mockStopListening).toHaveBeenCalled();
  });

  it('internet geri gelince süren (çevrimdışı başlamış) eşitlemeye katılmaz, ardından yeniden eşitler', async () => {
    await renderHook(() => useCloudSync());
    mockReconnect();
    expect(mockRequestRun).toHaveBeenCalledTimes(1);
    expect(mockRun).not.toHaveBeenCalled();
  });
});
