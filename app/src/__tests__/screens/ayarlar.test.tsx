import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import SettingsScreen from '@/app/ayarlar';

const mockSignOut = jest.fn();
const mockAuth = {
  profile: { id: 'u1', name: 'ayşe', role: 'sade', createdAt: '' } as {
    id: string;
    name: string;
    role: string;
    createdAt: string;
  } | null,
  session: { user: { email: 'ayse@mail.com' } } as { user: { email: string } } | null,
  homeRoute: '/sade',
  signOut: mockSignOut,
};
const mockPermission = { status: 'granted', missing: false, request: jest.fn() };

const mockConsent = {
  status: 'granted' as string | null,
  at: '2026-11-27T09:00:00.000Z' as string | null,
  withdraw: jest.fn(),
};

const mockLogout = {
  confirm: jest.fn(),
  reset: jest.fn(),
  notice: null as string | null,
  busy: false,
  error: null as string | null,
};
jest.mock('@/hooks/useAuth', () => ({ useAuth: () => mockAuth }));
jest.mock('@/hooks/useSignOut', () => ({ useSignOut: () => mockLogout }));
jest.mock('@/hooks/useConsent', () => ({ useConsent: () => mockConsent }));
jest.mock('@/hooks/useNotificationPermission', () => ({
  useNotificationPermission: () => mockPermission,
}));
jest.mock('@/components/test-notification-button', () => ({ TestNotificationButton: () => null }));
const mockParams: { kaydedildi?: string } = {};
jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    back: jest.fn(),
    replace: jest.fn(),
    setParams: jest.fn(),
    canGoBack: () => true,
  },
  useLocalSearchParams: () => mockParams,
}));
jest.mock('expo-constants', () => ({ expoConfig: { version: '1.2.3' } }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

// Karakterizasyon: Ayarlar ekranı bölünmeden önce.
describe('Ayarlar ekranı', () => {
  beforeEach(() => {
    mockSignOut.mockReset().mockResolvedValue(undefined);
    mockLogout.confirm.mockReset().mockResolvedValue(undefined);
    mockLogout.reset.mockReset();
    mockLogout.notice = null;
    mockPermission.missing = false;
  });

  it('adı, baş harfi, e-postayı, kullanım biçimini ve sürümü gösterir', async () => {
    await render(<SettingsScreen />);
    expect(screen.getByText('ayşe')).toBeTruthy();
    expect(screen.getByText('A')).toBeTruthy();
    expect(screen.getByText('ayse@mail.com')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Kullanım biçimi, Sade kullanım' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Bildirimler, Açık' })).toBeTruthy();
    expect(screen.getByText('Sürüm 1.2.3')).toBeTruthy();
  });

  it('bildirim izni kapalıysa "Kapalı" yazar; profil yoksa "Hesap" der', async () => {
    mockPermission.missing = true;
    const saved = { profile: mockAuth.profile, session: mockAuth.session };
    mockAuth.profile = null;
    mockAuth.session = null;
    await render(<SettingsScreen />);
    expect(screen.getByRole('button', { name: 'Bildirimler, Kapalı' })).toBeTruthy();
    // "Hesap" iki yerde: profil kartında (ad yokken) ve bölüm başlığında.
    expect(screen.getByRole('header', { name: 'Hesap' })).toBeTruthy();
    expect(screen.getAllByText('Hesap')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Kullanım biçimi' })).toBeTruthy();
    Object.assign(mockAuth, saved);
  });

  it('çıkış onaylanınca kuyruk boşaltılıp oturum kapanır', async () => {
    await render(<SettingsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Çıkış yap' }));
    expect(screen.getByText('Çıkış yapmak istiyor musunuz?')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Evet, çıkış yap' }));
    await waitFor(() => expect(mockLogout.confirm).toHaveBeenCalledTimes(1));
  });

  it('gönderilmemiş kayıt kaldıysa onayda yazar; vazgeçince uyarı sıfırlanır', async () => {
    mockLogout.notice = 'Gönderilmemiş 2 kayıt var; internete bağlanınca gönderilir.';
    await render(<SettingsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Çıkış yap' }));
    expect(
      screen.getByText('Gönderilmemiş 2 kayıt var; internete bağlanınca gönderilir.'),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Yine de çıkış yap' }));
    expect(mockLogout.confirm).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByRole('button', { name: 'Vazgeç' }));
    expect(mockLogout.reset).toHaveBeenCalled();
  });
});

describe('Ayarlar: sağlık verisi ve aile', () => {
  beforeEach(() => {
    mockAuth.profile = { id: 'u1', name: 'ayşe', role: 'sade', createdAt: '' };
    mockConsent.status = 'granted';
    mockConsent.withdraw.mockReset().mockResolvedValue(undefined);
  });

  it('rıza verildiyse tarihini gösterir; geri alma penceresi telefondaki verinin kaldığını söyler', async () => {
    await render(<SettingsScreen />);
    await fireEvent.press(
      screen.getByRole('button', { name: 'Sağlık verisi rızası, Verildi · 27 Kasım 2026' }),
    );
    expect(screen.getByText('Rızanızı geri almak istiyor musunuz?')).toBeTruthy();
    expect(
      screen.getByText(
        'Sunucudaki ilaç bilgileriniz ve aile bağlantılarınız silinecek. Telefonunuzdaki ilaçlar ve hatırlatmalar devam eder.',
      ),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Rızamı geri al' }));
    await waitFor(() => expect(mockConsent.withdraw).toHaveBeenCalled());
  });

  it('rıza yoksa satır rıza ekranını açar, aile bağlama "rıza gerekir" diye pasif görünür', async () => {
    const { router } = jest.requireMock('expo-router');
    mockConsent.status = 'declined';
    await render(<SettingsScreen />);
    expect(
      screen.getByRole('button', { name: 'Ailemi bağla, Bunun için rıza gerekir' }),
    ).toBeDisabled();
    await fireEvent.press(screen.getByRole('button', { name: 'Sağlık verisi rızası, Verilmedi' }));
    expect(router.push).toHaveBeenCalledWith('/saglik-verisi-rizasi');
  });

  it('rıza varsa "Ailemi bağla" davet kodu ekranını açar', async () => {
    const { router } = jest.requireMock('expo-router');
    mockAuth.profile = { id: 'u1', name: 'ayşe', role: 'standart', createdAt: '' };
    await render(<SettingsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Ailemi bağla' }));
    expect(router.push).toHaveBeenCalledWith('/ailemi-bagla');
  });

  it('aile rolünde bu bölüm görünmez; yerine "Yakınımı bağla" kodla bağlanmayı açar', async () => {
    const { router } = jest.requireMock('expo-router');
    mockAuth.profile = { id: 'u1', name: 'ayşe', role: 'aile', createdAt: '' };
    await render(<SettingsScreen />);
    expect(screen.queryByText('Sağlık verisi rızası')).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Yakınımı bağla' }));
    expect(router.push).toHaveBeenCalledWith('/kodla-baglan');
  });
});

describe('Ayarlar > Bildirimler', () => {
  it('ilaç sahibi için bildirim ayarları ekranını açar', async () => {
    const { router } = jest.requireMock('expo-router');
    mockAuth.profile = { id: 'u1', name: 'ayşe', role: 'standart', createdAt: '' };
    await render(<SettingsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Bildirimler, Açık' }));
    expect(router.push).toHaveBeenCalledWith('/bildirim-ayarlari');
  });

  it('hesap kartındaki kalem profil ekranını açar', async () => {
    const { router } = jest.requireMock('expo-router');
    await render(<SettingsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Profili düzenle' }));
    expect(router.push).toHaveBeenCalledWith('/profil');
  });

  it('aile üyesi de bildirim ayarları ekranını açar (e-posta tercihi)', async () => {
    const { router } = jest.requireMock('expo-router');
    mockAuth.profile = { id: 'u1', name: 'ayşe', role: 'aile', createdAt: '' };
    await render(<SettingsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Bildirimler, Açık' }));
    expect(router.push).toHaveBeenCalledWith('/bildirim-ayarlari');
  });

  it('ilaç sahibi "Doktor için rapor" ekranını açar', async () => {
    const { router } = jest.requireMock('expo-router');
    mockAuth.profile = { id: 'u1', name: 'ayşe', role: 'standart', createdAt: '' };
    await render(<SettingsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Doktor için rapor' }));
    expect(router.push).toHaveBeenCalledWith('/rapor');
  });

  it('aile üyesinde "Doktor için rapor" satırı yok', async () => {
    mockAuth.profile = { id: 'u1', name: 'ayşe', role: 'aile', createdAt: '' };
    await render(<SettingsScreen />);
    expect(screen.queryByRole('button', { name: 'Doktor için rapor' })).toBeNull();
  });

  it('"Hesabımı sil" silme ekranını açar', async () => {
    const { router } = jest.requireMock('expo-router');
    mockAuth.profile = { id: 'u1', name: 'ayşe', role: 'standart', createdAt: '' };
    await render(<SettingsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Hesabımı sil' }));
    expect(router.push).toHaveBeenCalledWith('/hesabi-sil');
  });
});

describe('Ayarlar: bilgi pencereleri', () => {
  beforeEach(() => {
    mockAuth.profile = { id: 'u1', name: 'ayşe', role: 'sade', createdAt: '' };
  });

  it('"Yazı boyutu" basılınca telefon ayarından değiştirildiğini anlatır; "Tamam" kapatır', async () => {
    await render(<SettingsScreen />);
    await fireEvent.press(
      screen.getByRole('button', { name: 'Yazı boyutu, Telefon ayarına uyar' }),
    );
    expect(
      screen.getByText(
        'Yazı boyutu telefonun ayarlarından değiştirilir. Uygulama bu ayara 1,6 kata kadar uyar.',
      ),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Tamam' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Tamam' })).toBeNull());
  });

  it('"Uygulama hakkında" basılınca sürümü, proje adını ve geliştiriciyi gösterir', async () => {
    await render(<SettingsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Uygulama hakkında, Sürüm 1.2.3' }));
    expect(
      screen.getByText(
        'İlaç Takip ve Aile Bilgilendirme Sistemi\nSürüm 1.2.3\nGeliştirici: Mustafa Bulut',
      ),
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Vazgeç' })).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'Tamam' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Tamam' })).toBeNull());
  });
});

// Kullanım biçimi kaydedilince Ayarlar'a dönülür; kısa onay bandı 5 saniye görünür.
describe('Ayarlar: kayıt onayı', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => {
    jest.useRealTimers();
    delete mockParams.kaydedildi;
  });

  it('kullanım biçimi kaydedildiyse yeni biçimi söyleyen onay görünür, sonra kaybolur', async () => {
    mockParams.kaydedildi = 'kullanim-bicimi';
    await render(<SettingsScreen />);
    expect(screen.getByText('Kullanım biçimi kaydedildi: Sade kullanım')).toBeTruthy();

    const { router } = jest.requireMock('expo-router');
    await act(() => jest.advanceTimersByTime(5000));
    expect(router.setParams).toHaveBeenCalledWith({ kaydedildi: undefined });
  });

  it('parametre yoksa onay yoktur', async () => {
    await render(<SettingsScreen />);
    expect(screen.queryByText(/kaydedildi/)).toBeNull();
  });
});
