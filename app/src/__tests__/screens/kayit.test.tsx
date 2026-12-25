import { fireEvent, render, screen } from '@testing-library/react-native';

import SignUpScreen from '@/app/kayit';

jest.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ signUp: jest.fn() }) }));
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), replace: jest.fn(), push: jest.fn(), canGoBack: () => false },
  useLocalSearchParams: () => ({ rol: 'sade' }),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

// Hesap oluştur ekranında geri düğmesi yoktu; kullanıcı yalnızca alttaki "Giriş yap"
// bağlantısıyla çıkabiliyordu. Geri düğmesi rol seçimine (Hoş geldiniz) döner.
describe('Hesap oluştur', () => {
  it('geri düğmesi rol seçimine döner', async () => {
    await render(<SignUpScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Geri' }));
    const { router } = jest.requireMock('expo-router');
    expect(router.replace).toHaveBeenCalledWith('/hos-geldiniz');
  });
});
