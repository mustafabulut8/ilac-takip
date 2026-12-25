import { fireEvent, render, screen, waitFor, within } from '@testing-library/react-native';
import { Alert } from 'react-native';

import { FontSize, MinButtonHeight } from '@/constants/theme';

import NotificationSettingsScreen from '@/app/bildirim-ayarlari';

const mockPermission = { status: 'granted', missing: false, request: jest.fn() };
type Settings = {
  alert: string;
  language: string;
  speakWhenOpen: boolean;
  secondReminder: boolean;
};
const VOICE: Settings = {
  alert: 'voice',
  language: 'tr',
  speakWhenOpen: true,
  secondReminder: true,
};
const mockSettings = {
  settings: VOICE as Settings | null,
  setAlert: jest.fn(),
  setLanguage: jest.fn(),
  setSpeakWhenOpen: jest.fn(),
  setSecondReminder: jest.fn(),
  preview: jest.fn(),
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

const checked = (name: RegExp) => screen.getByRole('radio', { name }).props.accessibilityState;

describe('Bildirim ayarları (hasta, ADR-045)', () => {
  beforeEach(() => {
    mockRole.role = 'standart';
    mockPermission.missing = false;
    mockSettings.settings = { ...VOICE };
    mockSettings.error = null;
    for (const fn of [
      mockSettings.setAlert,
      mockSettings.setLanguage,
      mockSettings.setSpeakWhenOpen,
      mockSettings.setSecondReminder,
      mockSettings.preview,
    ]) {
      fn.mockReset().mockResolvedValue(undefined);
    }
  });

  it('tek soru ve dört büyük seçenek; seçilen işaretli, başkası seçilebilir', async () => {
    await render(<NotificationSettingsScreen />);
    expect(screen.getByText('İlaç vaktinde nasıl uyarılmak istersiniz?')).toBeTruthy();
    expect(checked(/^Sesli uyarı/)).toEqual({ checked: true });
    for (const name of [/^Normal bildirim sesi/, /^Sessiz/, /^Hatırlatma istemiyorum/]) {
      expect(checked(name)).toEqual({ checked: false });
    }
    await fireEvent.press(screen.getByRole('radio', { name: /^Sessiz/ }));
    await waitFor(() => expect(mockSettings.setAlert).toHaveBeenCalledWith('silent'));
    await fireEvent.press(screen.getByRole('radio', { name: /^Normal bildirim sesi/ }));
    await waitFor(() => expect(mockSettings.setAlert).toHaveBeenCalledWith('sound'));
  });

  it('Dinle yalnızca sesli ve normal seste var; seçilen uyarının örneğini çalar', async () => {
    await render(<NotificationSettingsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Sesli uyarıyı dinle' }));
    expect(mockSettings.preview).toHaveBeenCalledWith('voice');
    await fireEvent.press(screen.getByRole('button', { name: 'Normal bildirim sesini dinle' }));
    expect(mockSettings.preview).toHaveBeenCalledWith('sound');
    expect(screen.getAllByRole('button', { name: /dinle$/ })).toHaveLength(2);
  });

  it('Türkçe/English yalnızca sesli uyarı seçiliyken görünür', async () => {
    const view = await render(<NotificationSettingsScreen />);
    expect(checked(/^Türkçe/)).toEqual({ checked: true });
    await fireEvent.press(screen.getByRole('radio', { name: /^English/ }));
    await waitFor(() => expect(mockSettings.setLanguage).toHaveBeenCalledWith('en'));

    mockSettings.settings = { ...VOICE, alert: 'sound' };
    await view.rerender(<NotificationSettingsScreen />);
    expect(screen.queryByRole('radio', { name: /^Türkçe/ })).toBeNull();
    expect(screen.queryByRole('radio', { name: /^English/ })).toBeNull();
  });

  it('açıkken okuma ve ikinci hatırlatma anahtarları, tek cümlelik açıklamayla', async () => {
    await render(<NotificationSettingsScreen />);
    const speak = screen.getByRole('switch', { name: /^Uygulama açıkken sesli okuma/ });
    const second = screen.getByRole('switch', { name: /^30 dk sonra ikinci hatırlatma/ });
    expect(speak.props.accessibilityState).toMatchObject({ checked: true });
    expect(screen.getByText('Uygulama açıkken ilacın adı ve dozu okunur.')).toBeTruthy();
    expect(
      screen.getByText('İlacı onaylamazsanız 30 dakika sonra bir kez daha hatırlatırız.'),
    ).toBeTruthy();
    await fireEvent.press(speak);
    expect(mockSettings.setSpeakWhenOpen).toHaveBeenCalledWith(false);
    await fireEvent.press(second);
    expect(mockSettings.setSecondReminder).toHaveBeenCalledWith(false);
  });

  it('Standart: "Hatırlatma istemiyorum" onay ister; vazgeçilirse değişmez', async () => {
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await render(<NotificationSettingsScreen />);
    await fireEvent.press(screen.getByRole('radio', { name: /^Hatırlatma istemiyorum/ }));
    expect(mockSettings.setAlert).not.toHaveBeenCalled();
    const [title, message, buttons] = alert.mock.calls[0]!;
    expect(title).toBe('Hatırlatmalar kapatılsın mı?');
    expect(message).toBe(
      'İlaç vaktinde uyarı almazsınız. Kaçırılan dozlar yine ailenize bildirilir.',
    );
    buttons!.find((button) => button.text === 'Kapat')!.onPress!();
    await waitFor(() => expect(mockSettings.setAlert).toHaveBeenCalledWith('off'));
    alert.mockRestore();
  });

  it('Sade: onay ekranda büyük ve belirgin; "Vazgeç" ile kapanır', async () => {
    mockRole.role = 'sade';
    const alert = jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    await render(<NotificationSettingsScreen />);
    await fireEvent.press(screen.getByRole('radio', { name: /^Hatırlatma istemiyorum/ }));
    expect(alert).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(
      screen.getByText(
        'İlaç vaktinde uyarı almazsınız. Kaçırılan dozlar yine ailenize bildirilir.',
      ),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Vazgeç' }));
    expect(screen.queryByRole('alert')).toBeNull();
    expect(mockSettings.setAlert).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByRole('radio', { name: /^Hatırlatma istemiyorum/ }));
    await fireEvent.press(screen.getByRole('button', { name: 'Evet, hatırlatmaları kapat' }));
    await waitFor(() => expect(mockSettings.setAlert).toHaveBeenCalledWith('off'));
    alert.mockRestore();
  });

  it('Sade: onay kaydırma alanında kaybolmaz; ortada açılan büyük pencere', async () => {
    mockRole.role = 'sade';
    await render(<NotificationSettingsScreen />);
    expect(screen.queryByTestId('hatirlatma-kapatma-onayi')).toBeNull();
    await fireEvent.press(screen.getByRole('radio', { name: /^Hatırlatma istemiyorum/ }));

    // Modal: kaydırma alanının dışında, ekranın ortasında açılır.
    const modal = screen.getByTestId('hatirlatma-kapatma-onayi');
    expect(modal.type).toBe('Modal');
    const dialog = within(modal);
    expect(dialog.getByText('Hatırlatmalar kapatılsın mı?')).toHaveStyle({
      fontSize: FontSize.title,
    });
    expect(dialog.getByRole('button', { name: 'Evet, hatırlatmaları kapat' })).toHaveStyle({
      minHeight: MinButtonHeight,
    });
    expect(dialog.getByRole('button', { name: 'Vazgeç' })).toHaveStyle({
      minHeight: MinButtonHeight,
    });
    expect(mockSettings.setAlert).not.toHaveBeenCalled();
  });

  it('kartlar tek ayar durumunu paylaşır; izin kapalıysa izin düğmesi; hata Türkçe', async () => {
    mockUseReminderSettings.mockClear();
    mockPermission.missing = true;
    mockSettings.error = 'Ayar kaydedilemedi. Lütfen tekrar deneyin.';
    await render(<NotificationSettingsScreen />);
    expect(mockUseReminderSettings).toHaveBeenCalledTimes(1);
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
    expect(screen.queryByText('İlaç vaktinde nasıl uyarılmak istersiniz?')).toBeNull();
    expect(screen.queryByRole('switch')).toBeNull();
    expect(screen.getByRole('radio', { name: /^Açık/ }).props.accessibilityState).toEqual({
      checked: true,
    });

    await fireEvent.press(screen.getByRole('radio', { name: /^Kapalı/ }));
    await waitFor(() => expect(mockEmail.setEnabled).toHaveBeenCalledWith(false));
  });

  it('"Kapalı" seçeneği uyarının nerede kaldığını açıkça söyler: aile panelinde', async () => {
    await render(<NotificationSettingsScreen />);
    expect(screen.getByRole('radio', { name: /^Kapalı/ })).toBeTruthy();
    expect(screen.getByText('Yalnızca aile panelinde')).toBeTruthy();
  });
});
