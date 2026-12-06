import { act, renderHook } from '@testing-library/react-native';

import { AuthError } from '@/errors';

import { useAccountDeletion } from '../useAccountDeletion';

const mockDelete = jest.fn();
jest.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ deleteAccount: mockDelete }) }));
jest.mock('@/hooks/useOnline', () => ({ useOnline: () => true }));

describe('useAccountDeletion', () => {
  beforeEach(() => mockDelete.mockReset());

  it('yazılan şifreyle siler', async () => {
    mockDelete.mockResolvedValue(undefined);
    const { result } = await renderHook(() => useAccountDeletion());
    await act(() => result.current.setPassword('Gizli-123'));
    await act(() => result.current.submit());
    expect(mockDelete).toHaveBeenCalledWith('Gizli-123');
    expect(result.current.error).toBeNull();
  });

  it('yanlış şifre alanın altında; yazmaya başlayınca kalkar', async () => {
    mockDelete.mockRejectedValue(new AuthError('invalid_credentials', 'yanlış', 'Şifre yanlış.'));
    const { result } = await renderHook(() => useAccountDeletion());
    await act(() => result.current.submit());
    expect(result.current.passwordError).toBe('Şifre yanlış.');
    expect(result.current.error).toBeNull();
    await act(() => result.current.setPassword('a'));
    expect(result.current.passwordError).toBeUndefined();
  });

  it('diğer hatalar formun altında', async () => {
    mockDelete.mockRejectedValue(new Error('500'));
    const { result } = await renderHook(() => useAccountDeletion());
    await act(() => result.current.submit());
    expect(result.current.error).toBe('Bir sorun oluştu. Lütfen yeniden deneyin.');
  });
});
