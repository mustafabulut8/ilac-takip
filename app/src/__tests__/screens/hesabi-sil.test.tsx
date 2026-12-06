import { fireEvent, render, screen } from '@testing-library/react-native';

import DeleteAccountScreen from '@/app/hesabi-sil';

const mockDeletion = {
  password: '',
  setPassword: jest.fn(),
  online: true,
  submit: jest.fn(),
  busy: false,
  passwordError: undefined as string | undefined,
  error: null as string | null,
};
jest.mock('@/hooks/useAccountDeletion', () => ({ useAccountDeletion: () => mockDeletion }));
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('Hesabımı sil', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Object.assign(mockDeletion, {
      password: '',
      online: true,
      busy: false,
      passwordError: undefined,
      error: null,
    });
  });

  it('ne silineceğini sayar; şifreyle kalıcı silme ve aynı boyda Vazgeç', async () => {
    await render(<DeleteAccountScreen />);
    for (const item of [
      'Hesabınız',
      'İlaçlarınız ve doz geçmişiniz',
      'İlaç fotoğrafları',
      'Aile bağlantıları ve uyarılar',
    ]) {
      expect(screen.getByText(item)).toBeTruthy();
    }
    expect(screen.getByText('Bu işlem geri alınamaz.')).toBeTruthy();
    await fireEvent.changeText(screen.getByPlaceholderText('Şifreniz'), 'Gizli-123');
    expect(mockDeletion.setPassword).toHaveBeenCalledWith('Gizli-123');
    await fireEvent.press(screen.getByRole('button', { name: 'Hesabımı kalıcı olarak sil' }));
    expect(mockDeletion.submit).toHaveBeenCalled();

    const { router } = jest.requireMock('expo-router');
    await fireEvent.press(screen.getByRole('button', { name: 'Vazgeç' }));
    expect(router.back).toHaveBeenCalled();
  });

  it('internet yoksa düğme kapalı ve neden yazılır', async () => {
    mockDeletion.online = false;
    await render(<DeleteAccountScreen />);
    expect(screen.getByText('İnternet bağlantısı gerekiyor')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Hesabımı kalıcı olarak sil' }).props.accessibilityState,
    ).toMatchObject({ disabled: true });
  });

  it('şifre hatası ve genel hata gösterilir; silinirken düğme kapalı', async () => {
    Object.assign(mockDeletion, {
      busy: true,
      passwordError: 'Şifre yanlış.',
      error: 'Hesabınız silinemedi. İnternet bağlantınızı kontrol edip yeniden deneyin.',
    });
    await render(<DeleteAccountScreen />);
    expect(screen.getByText('Şifre yanlış.')).toBeTruthy();
    expect(
      screen.getByText('Hesabınız silinemedi. İnternet bağlantınızı kontrol edip yeniden deneyin.'),
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Hesap siliniyor' }).props.accessibilityState,
    ).toMatchObject({ disabled: true });
  });
});
