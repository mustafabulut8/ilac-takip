import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import FamilyHomeScreen from '@/app/aile';
import { Colors } from '@/constants/theme';
import FamilyMedicationsScreen from '@/app/yakin/[kisiId]/index';
import type { Dose, Medication } from '@/models';
import { makeMedication } from '@/test-utils/fakes';

const mockNow = new Date(2026, 10, 27, 9, 45);
const mockState = {
  online: true,
  people: null as unknown,
  error: null as string | null,
  lastUpdated: null as string | null,
};
const mockList = { medications: [] as Medication[] };
const mockUndelivered = { ids: [] as string[] };
const mockAlerts = { alerts: [] as unknown[], markSeen: jest.fn() };

jest.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ profile: { name: 'Ayşe' } }) }));
jest.mock('@/hooks/useNow', () => ({ useNow: () => mockNow }));
const mockFont = { scale: 1 };
jest.mock('@/hooks/useFontScale', () => ({ useFontScale: () => mockFont.scale }));
jest.mock('@/hooks/useOnline', () => ({ useOnline: () => mockState.online }));
jest.mock('@/hooks/useFamilyDashboard', () => ({
  useFamilyDashboard: () => ({
    people: mockState.people,
    error: mockState.error,
    lastUpdated: mockState.lastUpdated,
  }),
}));
jest.mock('@/hooks/useFamilyAlerts', () => ({
  useFamilyAlerts: () => ({ alerts: mockAlerts.alerts, markSeen: mockAlerts.markSeen }),
}));
jest.mock('@/hooks/useCareSubject', () => ({
  useCareSubject: () => ({ patientId: 'fatma', name: 'Fatma Bulut' }),
}));
jest.mock('@/hooks/useMedicationList', () => ({
  useMedicationList: () => ({
    medications: mockList.medications,
    now: mockNow,
    error: null,
    toggleMarkedLow: jest.fn(),
    remove: jest.fn(),
  }),
}));
jest.mock('@/hooks/useUndeliveredIds', () => ({ useUndeliveredIds: () => mockUndelivered.ids }));
jest.mock('@/hooks/useMedicationPhoto', () => ({ useMedicationPhoto: () => null }));
jest.mock('@/components/settings-button', () => ({ SettingsButton: () => null }));
jest.mock('expo-router', () => ({ router: { push: jest.fn(), back: jest.fn() } }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const { router } = jest.requireMock('expo-router');

const met = makeMedication({ id: 'met', name: 'Metformin', dose: '1000 mg' });
const cor = makeMedication({ id: 'cor', name: 'Coraspin', dose: '100 mg' });
const ato = makeMedication({ id: 'ato', name: 'Atorvastatin', dose: '20 mg' });
const dose = (medication: Medication, time: string, status: Dose['status']): Dose => ({
  medication,
  date: '2026-11-27',
  time,
  status,
});

function person(personId: string, name: string, relationLabel: string, summary: object | null) {
  return {
    link: { id: `l-${personId}`, personId, name, role: 'sade', relationLabel, createdAt: '' },
    summary,
  };
}

const fatma = person('fatma', 'Fatma Bulut', 'Annem', {
  medications: [met, cor, ato],
  doses: [
    dose(met, '09:00', 'kacirildi'),
    dose(cor, '13:00', 'alindi'),
    dose(ato, '21:00', 'bekliyor'),
  ],
  progress: { taken: 1, total: 3 },
  missed: [dose(met, '09:00', 'kacirildi')],
  undeliveredIds: ['ato'],
  remindersUntil: null,
});

beforeEach(() => {
  jest.clearAllMocks();
  mockFont.scale = 1;
  mockState.online = true;
  mockState.people = [fatma];
  mockState.lastUpdated = null;
  mockList.medications = [];
  mockUndelivered.ids = [];
  mockAlerts.alerts = [];
});

describe('Aile Paneli', () => {
  it('alınan dozun zamanlaması yazılır: erken ve geç; zamanında dozda ek yazı yok', async () => {
    const taken = (medication: Medication, time: string, offsetMs: number): Dose => ({
      ...dose(medication, time, 'alindi'),
      timing: {
        kind: offsetMs < 0 ? 'erken' : offsetMs > 1_800_000 ? 'gec' : 'zamaninda',
        offsetMs,
      },
    });
    mockState.people = [
      person('fatma', 'Fatma Bulut', 'Annem', {
        medications: [met, cor, ato],
        doses: [
          taken(met, '09:00', -70 * 60_000),
          taken(cor, '13:00', 45 * 60_000),
          taken(ato, '21:00', 0),
        ],
        progress: { taken: 3, total: 3 },
        missed: [],
        undeliveredIds: [],
        remindersUntil: null,
      }),
    ];
    await render(<FamilyHomeScreen />);

    expect(screen.getByText('Erken alındı · 1 saat 10 dakika önce')).toBeTruthy();
    expect(screen.getByText('Geç alındı · 45 dakika sonra')).toBeTruthy();
    expect(screen.queryAllByText(/alındı ·/)).toHaveLength(2);
  });

  it('çok erken alınan doz kırmızı ve rozetle; erken ve geç kahverengi; ayrı kırmızı kart yok', async () => {
    const colorOf = (text: string) => StyleSheet.flatten(screen.getByText(text).props.style).color;
    mockState.people = [
      person('fatma', 'Fatma Bulut', 'Annem', {
        medications: [met, cor, ato],
        doses: [
          { ...dose(met, '09:00', 'alindi'), timing: { kind: 'erken', offsetMs: -70 * 60_000 } },
          { ...dose(cor, '13:00', 'alindi'), timing: { kind: 'gec', offsetMs: 45 * 60_000 } },
          // Saati henüz gelmemiş, 3 saat önce alınmış doz.
          {
            ...dose(ato, '21:00', 'alindi'),
            timing: { kind: 'cok-erken', offsetMs: -180 * 60_000 },
          },
        ],
        progress: { taken: 3, total: 3 },
        missed: [],
        undeliveredIds: [],
        remindersUntil: null,
      }),
    ];
    await render(<FamilyHomeScreen />);

    expect(colorOf('Çok erken alındı · 3 saat önce')).toBe(Colors.danger);
    expect(screen.getByText('Çok erken')).toBeTruthy();
    expect(colorOf('Erken alındı · 1 saat 10 dakika önce')).toBe(Colors.pending);
    expect(colorOf('Geç alındı · 45 dakika sonra')).toBe(Colors.pending);
    // Çok erken için kart yalnızca "Son uyarılar"da (sunucu uyarısı); panel kendi kartını açmaz.
    expect(screen.queryByText(/kaçırıldı/i)).toBeNull();
  });

  it('kırmızı uyarı kartı kaçırılan dozu gösterir; "Annemi ara" düğmesi yok', async () => {
    await render(<FamilyHomeScreen />);
    expect(screen.getByText('Annem 09:00 dozunu almadı')).toBeTruthy();
    expect(screen.getByText('Metformin 1000 mg · 45 dakika geçti')).toBeTruthy();
    expect(screen.queryByText(/ara$/)).toBeNull();
  });

  it('kişi kartı: ilerleme yüzde olmadan, doz durumları ve telefona ulaşmamış ilaç', async () => {
    await render(<FamilyHomeScreen />);
    expect(screen.getByText('Annem · Sade mod')).toBeTruthy();
    expect(screen.getByText('Bugün 1 / 3 ilaç alındı')).toBeTruthy();
    expect(screen.queryByText(/%/)).toBeNull();
    expect(screen.getByText('Kaçırıldı')).toBeTruthy();
    expect(screen.getByText('Alındı')).toBeTruthy();
    expect(screen.getByText('Bekliyor')).toBeTruthy();
    expect(screen.getAllByText('Henüz telefona ulaşmadı')).toHaveLength(1);
  });

  it('yakının hatırlatmaları 48 saatten az sonra bitiyorsa kartında uyarı görünür', async () => {
    const soon = person('fatma', 'Fatma Bulut', 'Annem', {
      ...(fatma.summary as object),
      remindersUntil: '2026-11-28T09:00:00.000Z',
    });
    mockState.people = [soon];
    await render(<FamilyHomeScreen />);
    expect(screen.getByText(/^Annem telefonundaki hatırlatmalar yakında bitiyor/)).toBeTruthy();
  });

  it('yakın hatırlatmaları kapattıysa kartında hastanın adıyla uyarı görünür (ADR-045)', async () => {
    const off = person('fatma', 'Fatma Bulut', 'Annem', {
      ...(fatma.summary as object),
      reminderAlert: 'off',
    });
    mockState.people = [off];
    await render(<FamilyHomeScreen />);
    expect(
      screen.getByText(
        'Fatma Bulut ilaç hatırlatmalarını kapattı. Kaçırılan dozları size yine bildiririz.',
      ),
    ).toBeTruthy();
  });

  it('hatırlatmalar bitmiyorsa (boş) uyarı yok', async () => {
    await render(<FamilyHomeScreen />);
    expect(screen.queryByText(/hatırlatmalar yakında bitiyor/)).toBeNull();
  });

  it('birden fazla yakın ayrı kartlarda görünür', async () => {
    mockState.people = [fatma, person('ali', 'Ali Bulut', 'Babam', null)];
    await render(<FamilyHomeScreen />);
    expect(screen.getByText('Takip ettiğiniz kişiler')).toBeTruthy();
    expect(screen.getByText('Fatma Bulut')).toBeTruthy();
    expect(screen.getByText('Babam · Sade mod')).toBeTruthy();
    expect(screen.getAllByRole('button', { name: /için ilaç ekle$/ })).toHaveLength(2);
  });

  it('"İlaç ekle" yakının sihirbazını, "İlaçları yönet" listesini açar', async () => {
    await render(<FamilyHomeScreen />);
    const params = { kisiId: 'fatma', ad: 'Fatma Bulut' };
    await fireEvent.press(screen.getByRole('button', { name: 'Fatma Bulut için ilaç ekle' }));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/yakin/[kisiId]/ilac-ekle', params });
    await fireEvent.press(screen.getByRole('button', { name: 'Fatma Bulut: ilaçları yönet' }));
    expect(router.push).toHaveBeenCalledWith({ pathname: '/yakin/[kisiId]', params });
  });

  it('kişi kartı düğmeleri (D1): üçü de tam genişlikte alt alta (etiket tek satırda kalır)', async () => {
    await render(<FamilyHomeScreen />);
    const second = screen.getByTestId('kisi-ikincil-dugmeler');
    expect(StyleSheet.flatten(second.props.style).flexDirection).toBe('column');
    const manage = within(second).getByRole('button', { name: 'Fatma Bulut: ilaçları yönet' });
    const labs = within(second).getByRole('button', { name: 'Fatma Bulut: tahlilleri yönet' });
    expect(StyleSheet.flatten(manage.props.style).flex).toBeUndefined();
    expect(StyleSheet.flatten(labs.props.style).flex).toBeUndefined();
    expect(within(second).queryByRole('button', { name: /ilaç ekle$/ })).toBeNull();
    const add = screen.getByRole('button', { name: 'Fatma Bulut için ilaç ekle' });
    expect(StyleSheet.flatten(add.props.style).flex).toBeUndefined();
  });

  it('kişi kartı düğmeleri: yazı çok büyükse ikisi de alt alta (kelime bölünmez)', async () => {
    mockFont.scale = 2;
    await render(<FamilyHomeScreen />);
    const second = screen.getByTestId('kisi-ikincil-dugmeler');
    expect(StyleSheet.flatten(second.props.style).flexDirection).toBe('column');
  });

  it('doz satırı (D1): durum etiketi saatin yanında; ilaç adı ve zamanlama tam genişlikte', async () => {
    await render(<FamilyHomeScreen />);
    const [top] = screen.getAllByTestId('doz-ust-satir');
    expect(within(top!).getByText('09:00')).toBeTruthy();
    expect(within(top!).getByText('Kaçırıldı')).toBeTruthy();
    expect(within(top!).queryByText('Metformin 1000 mg')).toBeNull();
    expect(screen.getByText('Metformin 1000 mg')).toBeTruthy();
  });

  it('"Tahlilleri yönet" yakının tahlillerini açar', async () => {
    await render(<FamilyHomeScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Fatma Bulut: tahlilleri yönet' }));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/yakin/[kisiId]/tahliller',
      params: { kisiId: 'fatma', ad: 'Fatma Bulut' },
    });
  });

  it('çevrimdışıyken "İlaç ekle" kapalıdır ve nedeni yazar', async () => {
    mockState.online = false;
    await render(<FamilyHomeScreen />);
    expect(screen.getByText('İnternet bağlantısı gerekiyor')).toBeTruthy();
    const add = screen.getByRole('button', { name: 'Fatma Bulut için ilaç ekle' });
    expect(add.props.accessibilityState).toMatchObject({ disabled: true });
  });

  it('çevrimdışıyken son güncellemenin saati yazar; durumlar yine gösterilir', async () => {
    mockState.online = false;
    mockState.lastUpdated = new Date(2026, 10, 27, 20, 40).toISOString();
    await render(<FamilyHomeScreen />);
    expect(
      screen.getByText('Son güncelleme: 20:40. Durumlar saate göre hesaplanıyor.'),
    ).toBeTruthy();
    expect(screen.getAllByText(/Kaçırıldı/).length).toBeGreaterThan(0);
  });

  it('bağlantı yoksa "Yakınımı bağla" boş durumu görünür', async () => {
    mockState.people = [];
    await render(<FamilyHomeScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Yakınımı bağla' }));
    expect(router.push).toHaveBeenCalledWith('/kodla-baglan');
  });
});

describe('Yakının ilaçları (yönet)', () => {
  it('başlıkta yakının adı; telefona ulaşmamış ilaçta not, ulaşınca yok', async () => {
    mockList.medications = [met, ato];
    mockUndelivered.ids = ['ato'];
    const { rerender } = await render(<FamilyMedicationsScreen />);
    expect(screen.getByText('Fatma Bulut ilaçları')).toBeTruthy();
    expect(screen.getAllByText('Henüz telefona ulaşmadı')).toHaveLength(1);
    mockUndelivered.ids = [];
    await rerender(<FamilyMedicationsScreen />);
    expect(screen.queryByText('Henüz telefona ulaşmadı')).toBeNull();
  });

  it('çevrimdışıyken ekleme, düzenleme ve silme kapalıdır', async () => {
    mockState.online = false;
    mockList.medications = [met];
    await render(<FamilyMedicationsScreen />);
    expect(screen.getByText('İnternet bağlantısı gerekiyor')).toBeTruthy();
    for (const name of ['İlaç ekle', 'Metformin: düzenle', 'Metformin: sil']) {
      expect(screen.getByRole('button', { name }).props.accessibilityState).toMatchObject({
        disabled: true,
      });
    }
  });

  it('düzenleme yakının altındaki rotaya gider', async () => {
    mockList.medications = [met];
    await render(<FamilyMedicationsScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Metformin: düzenle' }));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/yakin/[kisiId]/ilac-duzenle/[id]',
      params: { kisiId: 'fatma', id: 'met' },
    });
  });
});

describe('Aile Paneli: Son uyarılar (sunucu görevi, ADR-034)', () => {
  const serverAlert = {
    deliveryId: 'teslim1',
    sentAt: '2026-11-27T08:31:00.000Z',
    patientId: 'fatma',
    doseId: 'met_2026-11-27_09:00',
    medicationName: 'Metformin',
    kind: 'missed',
    scheduledAt: '2026-11-27T08:00:00.000Z',
    takenAt: null,
  };

  it('uyarı telefonun saatiyle yazılır; aynı doz için ikinci kırmızı kart çıkmaz', async () => {
    mockAlerts.alerts = [serverAlert];
    await render(<FamilyHomeScreen />);
    expect(screen.getByText('Son uyarılar')).toBeTruthy();
    expect(screen.getByText('Doz işaretlenmedi')).toBeTruthy();
    expect(
      screen.getByText(
        "Fatma Bulut'un 09:00 Metformin dozu 09:30'a kadar uygulamada işaretlenmedi.",
      ),
    ).toBeTruthy();
    expect(screen.queryByText('Annem 09:00 dozunu almadı')).toBeNull();
  });

  it('"Gördüm" uyarıyı kapatır', async () => {
    mockAlerts.alerts = [serverAlert];
    await render(<FamilyHomeScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Gördüm' }));
    expect(mockAlerts.markSeen).toHaveBeenCalledWith('teslim1');
  });

  it('uyarı yokken bölüm görünmez; panelin kendi hesabı sürer', async () => {
    await render(<FamilyHomeScreen />);
    expect(screen.queryByText('Son uyarılar')).toBeNull();
    expect(screen.getByText('Annem 09:00 dozunu almadı')).toBeTruthy();
  });
});
