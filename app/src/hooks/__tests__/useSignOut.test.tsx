import { act, renderHook } from '@testing-library/react-native';

import { useSignOut } from '../useSignOut';

const mockFlush = jest.fn();
const mockSignOut = jest.fn();

jest.mock('@/services', () => ({
  syncService: { flush: () => mockFlush() },
}));
jest.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ signOut: mockSignOut }) }));

describe('useSignOut (çıkıştan önce kuyruğu boşaltma)', () => {
  beforeEach(() => {
    mockFlush.mockReset();
    mockSignOut.mockReset().mockResolvedValue(undefined);
  });

  it('kuyruk gönderildiyse oturumu kapatır', async () => {
    mockFlush.mockResolvedValue(0);
    const { result } = await renderHook(() => useSignOut());
    await act(() => result.current.confirm());
    expect(mockSignOut).toHaveBeenCalledTimes(1);
    expect(result.current.pending).toBeNull();
  });

  it('gönderilemeyen kayıt kalırsa önce uyarır; ikinci onayda beklemeden çıkar', async () => {
    mockFlush.mockResolvedValue(2);
    const { result } = await renderHook(() => useSignOut());

    await act(() => result.current.confirm());
    expect(mockSignOut).not.toHaveBeenCalled();
    expect(result.current.pending).toBe(2);
    expect(result.current.notice).toBe(
      'Gönderilmemiş 2 kayıt var; internete bağlanınca gönderilir.',
    );

    await act(() => result.current.confirm());
    expect(mockFlush).toHaveBeenCalledTimes(1);
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });

  it('vazgeçince uyarı sıfırlanır; sonraki çıkışta yeniden denenir', async () => {
    mockFlush.mockResolvedValue(1);
    const { result } = await renderHook(() => useSignOut());
    await act(() => result.current.confirm());
    await act(async () => result.current.reset());
    expect(result.current.pending).toBeNull();
    expect(result.current.notice).toBeNull();
    await act(() => result.current.confirm());
    expect(mockFlush).toHaveBeenCalledTimes(2);
  });
});
