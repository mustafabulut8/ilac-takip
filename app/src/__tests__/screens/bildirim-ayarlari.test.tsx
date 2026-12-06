import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import NotificationSettingsScreen from '@/app/bildirim-ayarlari';

const mockPermission = { status: 'granted', missing: false, request: jest.fn() };
const mockSettings = {
  settings: { secondReminder: true, sound: 'tr' } as {
    secondReminder: boolean;
    sound: string;
  } | null,
  setSecondReminder: jest.fn(),
  setSound: jest.fn(),
  error: null as string | null,
};

jest.mock('@/hooks/useNotificationPermission', () => ({
  useNotificationPermission: () => mockPermission,
}));
const mockUseReminderSettings = jest.fn(() => mockSettings);
jest.mock('@/hooks/useReminderSettings', () => ({
  useReminderSettings: () => mockUseReminderSettings(),
}));
const mockRole = { role: 'standart' };
jest.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    profile: { role: mockRole.role },
    session: { user: { email: 'aile@ornek.com' } },
  }),
}));
const mockEmail = {
  enabled: true as boolean | null,
  setEnabled: jest.fn(),
  error: null as string | null,
};
jest.mock('@/hooks/useEmailAlerts', () => ({ useEmailAlerts: () => mockEmail }));
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('Bildirim ayarları (hasta)', () => {
  beforeEach(() => {
    mockRole.role = 'standart';
    mockPermission.missing = false;
    mockSettings.settings = { secondReminder: true, sound: 'tr' };
    mockSettings.error = null;
    mockSettings.setSecondReminder.mockReset().mockResolvedValue(undefined);
    mockSettings.setSound.mockReset().mockResolvedValue(undefined);
  });

  it('bildirim sesi varsayılan Türkçe; "English" veya "Standart ses" seçilebilir (ADR-039)', async () => {
    await render(<NotificationSettingsScreen />);
    expect(screen.getByText('Bildirim sesi')).toBeTruthy();
    expect(screen.getByRole('radio', { name: /^Türkçe/ }).props.accessibilityState).toEqual({
      checked: true,
    });
    expect(screen.getByRole('radio', { name: /^English/ }).props.accessibilityState).toEqual({
      checked: false,
    });

    await fireEvent.press(screen.getByRole('radio', { name: /^English/ }));
    await waitFor(() => expect(mockSettings.setSound).toHaveBeenCalledWith('en'));
    await fireEvent.press(screen.getByRole('radio', { name: /^Standart ses/ }));
    await waitFor(() => expect(mockSettings.setSound).toHaveBeenCalledWith('default'));
  });

  it('iki kart aynı ayarı kullanır: biri değişince öbürünün eski değeri geri yazılmaz', async () => {
    mockUseReminderSettings.mockClear();
    await render(<NotificationSettingsScreen />);
    expect(mockUseReminderSettings).toHaveBeenCalledTimes(1);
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

describe('Bildirim ayarları (aile)', () => {
  beforeEach(() => {
    mockRole.role = 'aile';
    mockEmail.enabled = true;
    mockEmail.setEnabled.mockReset().mockResolvedValue(undefined);
  });

  it('"E-posta ile haber ver" varsayılan açık; adres ve kapsam yazılır; ikinci hatırlatma yok', async () => {
    await render(<NotificationSettingsScreen />);
    expect(screen.getByText('E-posta ile haber ver')).toBeTruthy();
    expect(
      screen.getByText(
        'E-postalar aile@ornek.com adresine gider: kaçırılan, çok erken ve 2 saatten fazla geç alınan dozlar.',
      ),
    ).toBeTruthy();
    expect(screen.queryByText('İkinci hatırlatma')).toBeNull();
    expect(screen.queryByText('Bildirim sesi')).toBeNull();
    expect(screen.getByRole('radio', { name: /^Açık/ }).props.accessibilityState).toEqual({
      checked: true,
    });

    await fireEvent.press(screen.getByRole('radio', { name: /^Kapalı/ }));
    await waitFor(() => expect(mockEmail.setEnabled).toHaveBeenCalledWith(false));
  });
});
