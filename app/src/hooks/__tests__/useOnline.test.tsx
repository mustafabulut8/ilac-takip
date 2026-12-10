import { act, renderHook } from '@testing-library/react-native';

import { useOnline } from '../useOnline';

let mockOnline = true;
const mockListeners = new Set<(online: boolean) => void>();

jest.mock('@/services', () => ({
  connectivity: {
    current: () => mockOnline,
    subscribe: (listener: (online: boolean) => void) => {
      mockListeners.add(listener);
      return () => mockListeners.delete(listener);
    },
  },
}));

function emit(online: boolean) {
  mockOnline = online;
  mockListeners.forEach((listener) => listener(online));
}

describe('useOnline', () => {
  it('ortak bağlantı durumunu okur; internet gidip gelince bütün ekranlar güncellenir', async () => {
    mockOnline = false;
    const first = await renderHook(() => useOnline());
    const second = await renderHook(() => useOnline());
    expect(first.result.current).toBe(false);

    await act(async () => emit(true));
    expect(first.result.current).toBe(true);
    expect(second.result.current).toBe(true);

    await act(async () => emit(false));
    expect(second.result.current).toBe(false);

    await first.unmount();
    await second.unmount();
    expect(mockListeners.size).toBe(0);
  });
});
