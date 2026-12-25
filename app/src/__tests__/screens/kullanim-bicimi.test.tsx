import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import UsageModeScreen from '@/app/kullanim-bicimi';

const mockUpdateRole = jest.fn();
jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ profile: { role: 'standart' }, updateRole: mockUpdateRole }),
}));
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), navigate: jest.fn(), replace: jest.fn(), canGoBack: () => true },
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

// Kaydedince ekran açık kalıyordu; kullanıcı kaydın olup olmadığını anlayamıyordu.
describe('Kullanım biçimi', () => {
  beforeEach(() => {
    mockUpdateRole.mockReset().mockResolvedValue(undefined);
    const { router } = jest.requireMock('expo-router');
    router.back.mockClear();
    router.navigate.mockClear();
  });

  it("yeni biçim kaydedilince Ayarlar'a dönülür ve onay gösterilir", async () => {
    await render(<UsageModeScreen />);
    await fireEvent.press(screen.getByRole('radio', { name: /^Sade kullanım/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));

    await waitFor(() => expect(mockUpdateRole).toHaveBeenCalledWith('sade'));
    const { router } = jest.requireMock('expo-router');
    expect(router.navigate).toHaveBeenCalledWith({
      pathname: '/ayarlar',
      params: { kaydedildi: 'kullanim-bicimi' },
    });
  });

  it('kayıt başarısızsa ekran açık kalır', async () => {
    mockUpdateRole.mockRejectedValue(new Error('ağ'));
    await render(<UsageModeScreen />);
    await fireEvent.press(screen.getByRole('radio', { name: /^Sade kullanım/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));

    await waitFor(() => expect(mockUpdateRole).toHaveBeenCalled());
    const { router } = jest.requireMock('expo-router');
    expect(router.navigate).not.toHaveBeenCalled();
  });
});
