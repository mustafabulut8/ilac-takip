import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { ValidationError } from '@/errors';

import ProfileScreen from '@/app/profil';

const mockUpdateName = jest.fn();
jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ profile: { name: 'Ayşe' }, updateName: mockUpdateName }),
}));
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('Profil düzenleme', () => {
  beforeEach(() => mockUpdateName.mockReset().mockResolvedValue(undefined));

  it('mevcut adla açılır; kaydedince ad gönderilir ve geri dönülür', async () => {
    const { router } = jest.requireMock('expo-router');
    await render(<ProfileScreen />);
    expect(screen.getByRole('header', { name: 'Profil' })).toBeTruthy();
    const field = screen.getByDisplayValue('Ayşe');

    await fireEvent.changeText(field, 'Ayşe Yılmaz');
    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));

    await waitFor(() => expect(mockUpdateName).toHaveBeenCalledWith('Ayşe Yılmaz'));
    expect(router.back).toHaveBeenCalled();
  });

  it('ad boşsa alan hatası gösterilir ve ekran kapanmaz', async () => {
    const { router } = jest.requireMock('expo-router');
    router.back.mockClear();
    mockUpdateName.mockRejectedValue(new ValidationError({ name: 'Adınızı yazın.' }));
    await render(<ProfileScreen />);
    await fireEvent.changeText(screen.getByDisplayValue('Ayşe'), '');
    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));

    await waitFor(() => expect(screen.getByText('Adınızı yazın.')).toBeTruthy());
    expect(router.back).not.toHaveBeenCalled();
  });
});
