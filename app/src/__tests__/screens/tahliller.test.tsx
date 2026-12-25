import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { File } from 'expo-file-system';
import { router, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import type { ReactElement } from 'react';

import { LabDetailScreen } from '@/components/labs/lab-detail-screen';
import { FontSize } from '@/constants/theme';
import { OWN_LAB_ROUTES } from '@/components/labs/lab-routes';
import { AppError } from '@/errors';
import type { LabResult } from '@/models';
import { makeLab, makeLabFile } from '@/test-utils/lab-fakes';
import { makeLabHarness } from '@/test-utils/lab-providers';

import LabsTab from '@/app/(tabs)/tahlillerim';
import LabDetailRoute from '@/app/tahlil/[id]';
import LabEditRoute from '@/app/tahlil/[id]/duzenle';
import LabPageRoute from '@/app/tahlil/[id]/sayfa';
import AddLabScreen from '@/app/tahlil/ekle';
import LabsScreen from '@/app/tahlil';

// Ekran testleri: gerçek tahlil servisi, bellekte depo ve sahte dosyalar (ADR-041).
jest.mock('@/services', () => ({}));
// Varsayılan yazı boyu: kutu boyları FontSize ile karşılaştırılır (jest'te fontScale 2'dir).
jest.mock('@/hooks/useFontScale', () => ({ useFontScale: () => 1 }));
let mockRole = 'standart';
jest.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ profile: { role: mockRole } }) }));
jest.mock('@/hooks/useNow', () => ({ useNow: () => new Date(2026, 11, 6, 15, 0) }));
jest.mock('@/components/settings-button', () => ({ SettingsButton: () => null }));
jest.mock('@/components/notice-banner', () => ({ NoticeBanner: () => null }));
jest.mock('@/components/labs/zoomable-image', () => {
  const { Text } = jest.requireActual('react-native');
  return {
    ZoomableImage: ({ label }: { label: string }) => <Text>{`Yakınlaştırılabilir: ${label}`}</Text>,
  };
});
jest.mock('expo-router', () => ({
  router: {
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    setParams: jest.fn(),
    canGoBack: () => true,
  },
  useLocalSearchParams: jest.fn(),
}));
jest.mock('expo-file-system', () => ({ File: { pickFileAsync: jest.fn() } }));
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual('react-native');
  return {
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
    SafeAreaView: View,
  };
});

const params = jest.mocked(useLocalSearchParams);

const hemogram = makeLab('a', {
  title: 'Hemogram',
  kinds: ['kan'],
  takenOn: '2026-11-20',
  place: 'Şehir Hastanesi',
  files: [makeLabFile('p1'), makeLabFile('p2')],
});
const urine = makeLab('b', { title: 'Tam idrar', kinds: ['idrar'], takenOn: '2025-03-02' });
const xray = makeLab('c', {
  title: 'Röntgen',
  kinds: ['goruntuleme'],
  takenOn: '2026-10-01',
  files: [
    makeLabFile('r1'),
    makeLabFile('r2', { kind: 'pdf', fileName: 'r2.pdf', displayName: 'Rapor.pdf' }),
  ],
});

async function show(element: ReactElement, labs: LabResult[] = [hemogram, urine]) {
  const harness = makeLabHarness(labs);
  await render(element, { wrapper: harness.wrapper });
  return harness;
}

beforeEach(() => {
  mockRole = 'standart';
  jest.clearAllMocks();
});

describe('Tahlillerim (standart sekme)', () => {
  it('tahlil yoksa boş durum, ekle düğmesi ve ADR-028 notu', async () => {
    await show(<LabsTab />, []);
    await waitFor(() => expect(screen.getByText('Henüz tahlil eklemediniz')).toBeTruthy());
    expect(
      screen.getByText(
        'Uygulama tahlil sonuçlarınızı okumaz ve yorumlamaz. Sonuçlarınızı doktorunuzla değerlendirin.',
      ),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Tahlil ekle' }));
    expect(router.push).toHaveBeenCalledWith('/tahlil/ekle');
  });

  it('yıl ve aya göre gruplar; karta dokununca detay açılır', async () => {
    await show(<LabsTab />);
    await waitFor(() => expect(screen.getByRole('header', { name: '2026' })).toBeTruthy());
    expect(screen.getByRole('header', { name: 'Kasım 2026' })).toBeTruthy();
    expect(screen.getByRole('header', { name: 'Mart 2025' })).toBeTruthy();
    expect(screen.getByText('2 tahlil')).toBeTruthy();

    await fireEvent.press(
      screen.getByRole('button', { name: 'Hemogram, Kan · 20 Kasım 2026, 2 sayfa' }),
    );
    expect(router.push).toHaveBeenCalledWith({ pathname: '/tahlil/[id]', params: { id: 'a' } });
  });

  it('yıl, tür ve arama süzer; sonuç yoksa söyler', async () => {
    await show(<LabsTab />);
    await waitFor(() => expect(screen.getByText('2 tahlil')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Yıl 2025' }));
    expect(screen.getByText('2 tahlilden 1 tanesi gösteriliyor')).toBeTruthy();
    expect(screen.queryByText('Hemogram')).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Bütün yıllar' }));
    await fireEvent.changeText(screen.getByLabelText('Ara'), 'röntgen');
    expect(screen.getByText('Aramanıza uyan tahlil yok.')).toBeTruthy();
  });
});

describe('Tahlillerim: gönderilmemiş tahlil (ADR-041)', () => {
  it('kuyrukta bekleyen tahlilin kartında "Gönderilmedi" yazar; diğerinde yazmaz', async () => {
    const harness = makeLabHarness([hemogram, urine], { unsent: ['b'] });
    await render(<LabsTab />, { wrapper: harness.wrapper });
    await waitFor(() => expect(screen.getByText('Gönderilmedi')).toBeTruthy());
    expect(screen.getAllByText('Gönderilmedi')).toHaveLength(1);
    expect(
      screen.getByRole('button', { name: 'Tam idrar, İdrar · 2 Mart 2025, gönderilmedi' }),
    ).toBeTruthy();
  });
});

describe('Tahlillerim (sade)', () => {
  it('filtre ve arama yoktur; kartlar ve ekle düğmesi vardır', async () => {
    mockRole = 'sade';
    await show(<LabsScreen />);
    await waitFor(() => expect(screen.getByText('Hemogram')).toBeTruthy());
    expect(screen.queryByLabelText('Ara')).toBeNull();
    expect(screen.getByRole('button', { name: 'Tahlil ekle' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Geri' }));
    expect(router.back).toHaveBeenCalled();
  });
});

describe('Tahlil ekle', () => {
  const gallery = jest.mocked(ImagePicker.launchImageLibraryAsync);

  it('standart: galeriden sayfa, bilgiler, Kaydet; detaya geçer', async () => {
    gallery.mockResolvedValue({ canceled: false, assets: [{ uri: 'g1' }, { uri: 'g2' }] } as never);
    const harness = await show(<AddLabScreen />, []);
    await fireEvent.press(screen.getByRole('button', { name: 'Galeriden seç' }));
    await waitFor(() => expect(screen.getByText('Sayfalar (2)')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: '1. sayfayı kaldır' }));
    expect(screen.getByText('Sayfalar (1)')).toBeTruthy();

    // Türler çoklu seçimlidir; varsayılan "Diğer" seçilen türe yerini bırakır.
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Tür Kan' }));
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Tür İdrar' }));
    expect(screen.getByRole('checkbox', { name: 'Tür Kan' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Tür İdrar' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Tür Diğer' })).not.toBeChecked();
    await fireEvent.changeText(screen.getByLabelText('Başlık'), 'Hemogram');
    await fireEvent.changeText(screen.getByLabelText('Yer (isteğe bağlı)'), 'Aile hekimi');
    expect(screen.queryByRole('button', { name: /gün geri al/ })).toBeNull();
    await fireEvent.changeText(screen.getByLabelText('Tahlil tarihi'), '05122026');
    expect(screen.getByDisplayValue('05.12.2026')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));

    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith({
        pathname: '/tahlil/[id]',
        params: { id: 'yeni1' },
      }),
    );
    expect(harness.repository.items[0]).toMatchObject({
      title: 'Hemogram',
      kinds: ['kan', 'idrar'],
      takenOn: '2026-12-05',
      place: 'Aile hekimi',
    });
    expect(harness.files.saved).toEqual(['yeni1/yeni2.jpg']);
  });

  it('standart: "Dosya yükle (PDF)" ile PDF sayfa olarak eklenir', async () => {
    jest.mocked(File.pickFileAsync).mockResolvedValue({
      canceled: false,
      result: [{ uri: 'file:///sonuc.pdf', name: 'Sonuç.pdf', type: 'application/pdf' }],
    } as never);
    const harness = await show(<AddLabScreen />, []);
    await fireEvent.press(screen.getByRole('button', { name: 'Dosya yükle (PDF)' }));
    await waitFor(() => expect(screen.getByText('Sayfalar (1)')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));
    await waitFor(() => expect(harness.repository.items).toHaveLength(1));
    expect(harness.repository.items[0]?.files[0]).toMatchObject({
      kind: 'pdf',
      displayName: 'Sonuç.pdf',
    });
  });

  it('sayfa yoksa kaydetmez ve nedenini söyler', async () => {
    await show(<AddLabScreen />, []);
    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));
    await waitFor(() => expect(screen.getByText('Lütfen en az bir sayfa ekleyin.')).toBeTruthy());
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('kamera izni yoksa Türkçe mesaj', async () => {
    jest
      .mocked(ImagePicker.requestCameraPermissionsAsync)
      .mockResolvedValue({ granted: false } as never);
    await show(<AddLabScreen />, []);
    await fireEvent.press(screen.getByRole('button', { name: 'Fotoğraf çek' }));
    await waitFor(() =>
      expect(
        screen.getByText(
          'Kamera izni verilmedi. Galeriden seçebilir veya Ayarlar’dan izin verebilirsiniz.',
        ),
      ).toBeTruthy(),
    );
  });

  it('sade: yalnızca fotoğraf; bilgi alanları ve PDF yok, başlık önerilen', async () => {
    mockRole = 'sade';
    jest
      .mocked(ImagePicker.requestCameraPermissionsAsync)
      .mockResolvedValue({ granted: true } as never);
    jest
      .mocked(ImagePicker.launchCameraAsync)
      .mockResolvedValue({ canceled: false, assets: [{ uri: 'k1' }] } as never);
    const harness = await show(<AddLabScreen />, []);
    expect(screen.queryByLabelText('Başlık')).toBeNull();
    expect(screen.queryByRole('button', { name: /PDF/ })).toBeNull();
    // Tarih alanı Sade'de de var; "Bugün" düğmesiyle.
    expect(screen.getByDisplayValue('06.12.2026')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tahlil tarihini bugün yap' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Fotoğraf çek' }));
    await waitFor(() => expect(screen.getByText('Sayfalar (1)')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));
    await waitFor(() => expect(harness.repository.items).toHaveLength(1));
    expect(harness.repository.items[0]).toMatchObject({
      title: 'Tahlil – 6 Aralık 2026',
      kinds: ['diger'],
      takenOn: '2026-12-06',
    });
  });
});

describe('Tahlil detayı', () => {
  it('bilgileri ve sayfaları gösterir; sayfaya dokununca tam ekran açılır', async () => {
    params.mockReturnValue({ id: 'a' });
    await show(<LabDetailRoute />);
    await waitFor(() => expect(screen.getByRole('header', { name: 'Hemogram' })).toBeTruthy());
    expect(screen.getByText('Kan · 20 Kasım 2026')).toBeTruthy();
    expect(screen.getByText('Şehir Hastanesi')).toBeTruthy();
    expect(screen.getByText('Sayfalar (2)')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '2. sayfa, büyüterek aç' }));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/tahlil/[id]/sayfa',
      params: { id: 'a', i: '1' },
    });
  });

  it('sayfa sırası değişir; sayfa kaldırılır', async () => {
    params.mockReturnValue({ id: 'a' });
    const harness = await show(<LabDetailRoute />);
    await waitFor(() => expect(screen.getByText('Sayfalar (2)')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: '2. sayfa: yukarı taşı' }));
    await waitFor(() =>
      expect(harness.repository.items[0]?.files.map((file) => file.id)).toEqual(['p2', 'p1']),
    );
    await fireEvent.press(screen.getByRole('button', { name: '1. sayfa: kaldır' }));
    await waitFor(() => expect(screen.getByText('Sayfalar (1)')).toBeTruthy());
    expect(screen.queryByRole('button', { name: /kaldır/ })).toBeNull();
  });

  it('silme onay ister; onaylanınca tahlil ve dosyaları silinir', async () => {
    params.mockReturnValue({ id: 'a' });
    const harness = await show(<LabDetailRoute />);
    await waitFor(() => expect(screen.getByText('Sayfalar (2)')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Tahlili sil' }));
    expect(
      screen.getByText('“Hemogram” ve 2 sayfası silinecek. Bu işlem geri alınamaz.'),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Sil' }));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(harness.repository.items.map((lab) => lab.id)).toEqual(['b']);
    expect(harness.files.removedLabs).toEqual(['a']);
  });

  it('düzenleme açılır', async () => {
    params.mockReturnValue({ id: 'a' });
    await show(<LabDetailRoute />);
    await waitFor(() => expect(screen.getByText('Sayfalar (2)')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Bilgileri düzenle' }));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/tahlil/[id]/duzenle',
      params: { id: 'a' },
    });
  });

  it('düzenleme yetkisi yoksa düğmeler yerine açıklama', async () => {
    const harness = makeLabHarness([hemogram], { canEdit: () => false });
    await render(
      <LabDetailScreen id="a" routes={OWN_LAB_ROUTES} readOnlyNote="Bu tahlili Ayşe ekledi." />,
      { wrapper: harness.wrapper },
    );
    await waitFor(() => expect(screen.getByText('Bu tahlili Ayşe ekledi.')).toBeTruthy());
    expect(screen.queryByRole('button', { name: 'Tahlili sil' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Fotoğraf çek' })).toBeNull();
  });

  it('fotoğraflı tahlil "Paylaş" ile tek PDF olarak paylaşılır', async () => {
    params.mockReturnValue({ id: 'a' });
    const harness = await show(<LabDetailRoute />);
    await waitFor(() => expect(screen.getByText('Sayfalar (2)')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Paylaş' }));
    await waitFor(() =>
      expect(harness.sharing.calls).toEqual([
        ['share', 'a', 'file:///a/p1-page,file:///a/p2-page'],
      ]),
    );
  });

  it('PDF sayfasına dokununca telefonun görüntüleyicisi açılır; karışık tahlil sayfa sayfa paylaşılır', async () => {
    params.mockReturnValue({ id: 'c' });
    const harness = await show(<LabDetailRoute />, [xray]);
    await waitFor(() => expect(screen.getByText('Sayfalar (2)')).toBeTruthy());
    expect(screen.getByRole('button', { name: 'Dosya yükle (PDF)' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: '2. sayfa (PDF), telefonda aç' }));
    await waitFor(() =>
      expect(harness.sharing.calls).toEqual([['open', 'c', 'r2', 'file:///c/r2-page']]),
    );
    expect(router.push).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: 'Paylaş' })).toBeNull();
    expect(screen.getByText('Bu tahlilin sayfalarını tek tek paylaşabilirsiniz.')).toBeTruthy();
  });

  it('açma veya paylaşma başarısızsa Türkçe mesaj', async () => {
    params.mockReturnValue({ id: 'c' });
    const harness = await show(<LabDetailRoute />, [xray]);
    await waitFor(() => expect(screen.getByText('Sayfalar (2)')).toBeTruthy());
    harness.sharing.failWith = new AppError(
      'x',
      'Bu dosyayı açabilecek bir uygulama bulunamadı. “Paylaş” ile başka bir uygulamada açabilirsiniz.',
    );
    await fireEvent.press(screen.getByRole('button', { name: '2. sayfa (PDF), telefonda aç' }));
    await waitFor(() =>
      expect(screen.getByText(/açabilecek bir uygulama bulunamadı/)).toBeTruthy(),
    );
  });

  it('sade modda PDF yükleme yoktur', async () => {
    mockRole = 'sade';
    params.mockReturnValue({ id: 'a' });
    await show(<LabDetailRoute />);
    await waitFor(() => expect(screen.getByText('Sayfalar (2)')).toBeTruthy());
    expect(screen.queryByRole('button', { name: 'Dosya yükle (PDF)' })).toBeNull();
  });

  it('olmayan tahlilde "Tahlil bulunamadı."', async () => {
    params.mockReturnValue({ id: 'yok' });
    await show(<LabDetailRoute />);
    await waitFor(() => expect(screen.getByText('Tahlil bulunamadı.')).toBeTruthy());
  });
});

describe('Bilgileri düzenle', () => {
  it('değişen bilgi kaydedilir ve geri dönülür', async () => {
    params.mockReturnValue({ id: 'a' });
    const harness = await show(<LabEditRoute />);
    await waitFor(() => expect(screen.getByDisplayValue('Hemogram')).toBeTruthy());
    await fireEvent.changeText(screen.getByLabelText('Not (isteğe bağlı)'), 'Doktora götür');
    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(harness.repository.items[0]).toMatchObject({ title: 'Hemogram', note: 'Doktora götür' });
  });
});

/**
 * Bütün tahlil ekle/düzenle ekranları tek ortak formu (`lab-form`) ve ortak tarih alanını
 * kullanır. Sade yalnızca yazı boyutu ve alan sayısıyla ayrılır.
 */
describe('Ortak tahlil formu', () => {
  const routes = [
    ['ekle', 'standart', () => <AddLabScreen />],
    ['ekle', 'sade', () => <AddLabScreen />],
    ['düzenle', 'standart', () => <LabEditRoute />],
    ['düzenle', 'sade', () => <LabEditRoute />],
  ] as const;

  it.each(routes)('%s (%s): ortak form ve rakamla yazılan tarih alanı', async (_, role, route) => {
    mockRole = role;
    params.mockReturnValue({ id: 'a' });
    await show(route());
    await waitFor(() => expect(screen.getByTestId('lab-form')).toBeTruthy());
    const date = screen.getByLabelText('Tahlil tarihi');
    expect(screen.getByRole('button', { name: 'Tahlil tarihini bugün yap' })).toBeTruthy();
    // Eski gün/ay düğmeleri hiçbir ekranda yoktur.
    expect(screen.queryByRole('button', { name: /(gün|ay) (geri|ileri) al/ })).toBeNull();
    if (role === 'sade') {
      expect(date).toHaveStyle({ fontSize: FontSize.title });
      expect(screen.queryByLabelText('Başlık')).toBeNull();
      expect(screen.queryByRole('checkbox', { name: /^Tür / })).toBeNull();
    } else {
      expect(date).toHaveStyle({ fontSize: FontSize.body });
      expect(screen.getByLabelText('Başlık')).toBeTruthy();
      expect(screen.getAllByRole('checkbox', { name: /^Tür / }).length).toBeGreaterThan(1);
    }
  });

  it('sade düzenle: tarih yazılır, Bugün çalışır, diğer bilgiler korunur', async () => {
    mockRole = 'sade';
    params.mockReturnValue({ id: 'a' });
    const harness = await show(<LabEditRoute />);
    await waitFor(() => expect(screen.getByDisplayValue('20.11.2026')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Tahlil tarihini bugün yap' }));
    expect(screen.getByDisplayValue('06.12.2026')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Tahlil tarihi'), '01122026');
    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(harness.repository.items[0]).toMatchObject({
      title: 'Hemogram',
      kinds: ['kan'],
      place: 'Şehir Hastanesi',
      takenOn: '2026-12-01',
    });
  });

  it('sade düzenle: gelecekteki tarih kaydedilmez', async () => {
    mockRole = 'sade';
    params.mockReturnValue({ id: 'a' });
    await show(<LabEditRoute />);
    await waitFor(() => expect(screen.getByTestId('lab-form')).toBeTruthy());
    await fireEvent.changeText(screen.getByLabelText('Tahlil tarihi'), '10122026');
    expect(screen.getByText('Tahlil tarihi bugünden sonra olamaz.')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));
    expect(router.back).not.toHaveBeenCalled();
  });
});

describe('Tam ekran sayfa', () => {
  it('sayfa sırasını gösterir; Sonraki ve Kapat', async () => {
    params.mockReturnValue({ id: 'a', i: '0' });
    await show(<LabPageRoute />);
    await waitFor(() => expect(screen.getByText('1 / 2')).toBeTruthy());
    expect(screen.getByText('Yakınlaştırılabilir: Hemogram, 1. sayfa')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Sonraki' }));
    expect(router.setParams).toHaveBeenCalledWith({ i: '1' });
    await fireEvent.press(screen.getByRole('button', { name: 'Kapat' }));
    expect(router.back).toHaveBeenCalled();
  });

  it('sayfa "Bu sayfayı paylaş" ile paylaşılır', async () => {
    params.mockReturnValue({ id: 'a', i: '1' });
    const harness = await show(<LabPageRoute />);
    await waitFor(() => expect(screen.getByText('2 / 2')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Bu sayfayı paylaş' }));
    await waitFor(() =>
      expect(harness.sharing.calls).toEqual([['sharePage', 'a', 'p2', 'file:///a/p2-page']]),
    );
  });

  it('PDF sayfası tam ekranda değil, telefonun görüntüleyicisinde açılır', async () => {
    params.mockReturnValue({ id: 'c', i: '1' });
    const harness = await show(<LabPageRoute />, [xray]);
    await waitFor(() => expect(screen.getByText('Rapor.pdf')).toBeTruthy());
    expect(screen.queryByText(/Yakınlaştırılabilir/)).toBeNull();
    await fireEvent.press(screen.getByRole('button', { name: 'PDF’i aç' }));
    await waitFor(() =>
      expect(harness.sharing.calls).toEqual([['open', 'c', 'r2', 'file:///c/r2-page']]),
    );
  });

  it('geçersiz sıra son sayfaya iner', async () => {
    params.mockReturnValue({ id: 'a', i: '9' });
    await show(<LabPageRoute />);
    await waitFor(() => expect(screen.getByText('2 / 2')).toBeTruthy());
  });
});
