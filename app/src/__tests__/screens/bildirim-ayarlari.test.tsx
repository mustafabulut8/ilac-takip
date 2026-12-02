import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import NotificationSettingsScreen from '@/app/bildirim-ayarlari';

const mockPermission = { status: 'granted', missing: false, request: jest.fn() };
const mockSettings = {
  settings: { secondReminder: true } as { secondReminder: boolean } | null,
  setSecondReminder: jest.fn(),
  error: null as string | null,
};

jest.mock('@/hooks/useNotificationPermission', () => ({
  useNotificationPermission: () => mockPermission,
}));
jest.mock('@/hooks/useReminderSettings', () => ({ useReminderSettings: () => mockSettings }));
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('Bildirim ayarları (hasta)', () => {
  beforeEach(() => {
    mockPermission.missing = false;
    mockSettings.settings = { secondReminder: true };
    mockSettings.error = null;
    mockSettings.setSecondReminder.mockReset().mockResolvedValue(undefined);
  });

  it('ikinci hatırlatma varsayılan açık; "Kapalı" seçilince ayar değişir', async () => {
    await render(<NotificationSettingsScreen />);
    expect(screen.getByRole('header', { name: 'Bildirimler' })).toBeTruthy();
    expect(screen.getByText('İkinci hatırlatma')).toBeTruthy();
    expect(screen.getByRole('radio', { name: /^Açık/ }).props.accessibilityState).toEqual({
      checked: true,
    });

    await fireEvent.press(screen.getByRole('radio', { name: /^Kapalı/ }));
    await waitFor(() => expect(mockSettings.setSecondReminder).toHaveBeenCalledWith(false));
  });

  it('izin kapalıysa izin isteme düğmesi; kayıt hatası Türkçe gösterilir', async () => {
    mockPermission.missing = true;
    mockSettings.error = 'Ayar kaydedilemedi. Lütfen tekrar deneyin.';
    await render(<NotificationSettingsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Bildirimlere izin ver' }));
    expect(mockPermission.request).toHaveBeenCalled();
    expect(screen.getByText('Ayar kaydedilemedi. Lütfen tekrar deneyin.')).toBeTruthy();
  });
});
