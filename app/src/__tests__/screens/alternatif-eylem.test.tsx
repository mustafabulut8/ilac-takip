import { fireEvent, render, screen } from '@testing-library/react-native';

import SignInScreen from '@/app/giris';
import WelcomeScreen from '@/app/hos-geldiniz';
import SignUpScreen from '@/app/kayit';

jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ signIn: jest.fn(), signUp: jest.fn(), accountDeleted: false }),
}));
jest.mock('@/hooks/useFontScale', () => ({ useFontScale: () => 1 }));
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), replace: jest.fn(), push: jest.fn(), canGoBack: () => false },
  useLocalSearchParams: () => ({ rol: 'sade' }),
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

// "Zaten hesabım var · Giriş yap" tek satırlık bağlantıydı; en büyük yazıda ortadan
// bölünüyordu. Artık soru ayrı bir metin, eylem altında tam genişlikte çerçeveli düğme.
describe.each([
  ['Hoş geldiniz', WelcomeScreen, 'Zaten hesabım var', 'Giriş yap', 'push', '/giris'],
  ['Hesap oluştur', SignUpScreen, 'Zaten hesabım var', 'Giriş yap', 'replace', '/giris'],
  ['Giriş', SignInScreen, 'Hesabınız yok mu?', 'Hesap oluştur', 'replace', '/hos-geldiniz'],
] as const)('%s: alternatif eylem', (_name, Screen, prompt, label, method, target) => {
  it('soru ayrı metin, eylem çerçeveli düğme', async () => {
    await render(<Screen />);
    expect(screen.getByText(prompt)).toBeTruthy();
    expect(screen.queryByText(new RegExp(`·`))).toBeNull();
    // Giriş ekranında "Giriş yap" ana düğmedir; alternatif eylem en alttaki düğmedir.
    const [button] = screen.getAllByRole('button', { name: label }).slice(-1);
    if (!button) throw new Error(`${label} düğmesi yok`);
    await fireEvent.press(button);
    const { router } = jest.requireMock('expo-router');
    expect(router[method]).toHaveBeenCalledWith(target);
  });
});
