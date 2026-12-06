import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import * as Haptics from 'expo-haptics';

import TakeDoseScreen from '@/app/aldim/[id]';
import type { DoseLog } from '@/models';
import { makeMedication } from '@/test-utils/fakes';
import { makeMedicationsHarness } from '@/test-utils/providers';

// İlaç zamanı ekranı: gerçek doz hesabı ve onay, sahte depo; erteleme ve fotoğraf sahte.
jest.mock('@/services', () => {
  const { DoseCalculator } = jest.requireActual('@/services/DoseCalculator');
  return { doseCalculator: new DoseCalculator() };
});
jest.mock('@/hooks/useSnooze', () => ({
  useSnooze: () => ({ isSnoozed: false, error: null, snooze: jest.fn() }),
}));
jest.mock('@/hooks/useMedicationPhoto', () => ({ useMedicationPhoto: () => null }));
const mockListen = jest.fn();
jest.mock('@/hooks/useReadAloud', () => ({ useReadAloud: () => mockListen }));
const mockParams = { id: 'ilac1', time: '08:00', date: '2026-11-16' };
jest.mock('expo-router', () => ({
  router: { canGoBack: () => true, back: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: () => mockParams,
}));
jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn().mockResolvedValue(undefined),
  NotificationFeedbackType: { Success: 'success' },
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

const NOW = new Date(2026, 10, 16, 8, 10);

const { router } = jest.requireMock('expo-router');

async function renderScreen(doseLogs: DoseLog[] = []) {
  jest.useFakeTimers({ now: NOW });
  const harness = makeMedicationsHarness([makeMedication()], { now: () => NOW, doseLogs });
  await render(<TakeDoseScreen />, { wrapper: harness.wrapper });
  await waitFor(() => expect(screen.getByText('Aspirin')).toBeTruthy());
  return harness;
}

afterEach(() => {
  jest.useRealTimers();
  jest.clearAllMocks();
  mockParams.time = '08:00';
});

describe('İlaç zamanı ekranı', () => {
  it('"Aldım" dozu kaydeder, stoğu düşürür, titreşir ve tamamlandı ekranını açar', async () => {
    const { storage } = await renderScreen();
    await fireEvent.press(screen.getByLabelText('Aspirin ilacını aldım'));
    await waitFor(() => expect(screen.getByText('Tamamlandı')).toBeTruthy());
    expect(storage.doseLogs).toHaveLength(1);
    expect(storage.medications[0]?.stock).toBe(9);
    expect(Haptics.notificationAsync).toHaveBeenCalledWith('success');
  });

  it('kaydedilemezse Türkçe hata gösterir ve ekranda kalır', async () => {
    const { storage } = await renderScreen();
    storage.failWrites = true;
    await fireEvent.press(screen.getByLabelText('Aspirin ilacını aldım'));
    await waitFor(() =>
      expect(screen.getByText('Kaydedilemedi. Lütfen tekrar deneyin.')).toBeTruthy(),
    );
    expect(screen.queryByText('Tamamlandı')).toBeNull();
    await act(async () => {});
  });
});

describe('İlaç zamanı: çok erken onay (ADR-030)', () => {
  beforeEach(() => {
    mockParams.time = '20:00';
  });

  it('saatinden 2 saatten önce basınca sorar; "Hayır" hiçbir şey yazmaz', async () => {
    const { storage } = await renderScreen();
    await fireEvent.press(screen.getByLabelText('Aspirin ilacını aldım'));

    expect(
      screen.getByText('Bu dozun saati 20:00. Şimdi almak istediğinize emin misiniz?'),
    ).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Hayır, yanlışlıkla bastım' }));

    expect(storage.doseLogs).toEqual([]);
    expect(router.back).toHaveBeenCalled();
  });

  it('"Evet, aldım" dozu kaydeder', async () => {
    const { storage } = await renderScreen();
    await fireEvent.press(screen.getByLabelText('Aspirin ilacını aldım'));
    await fireEvent.press(screen.getByRole('button', { name: 'Evet, aldım' }));

    await waitFor(() => expect(screen.getByText('Tamamlandı')).toBeTruthy());
    expect(storage.doseLogs).toHaveLength(1);
  });
});

describe('İlaç zamanı: "Geri al" ve "Bu dozu atla"', () => {
  it('onaydan sonra 10 saniye "Geri al": soru sormadan kaydı siler, stoğu geri ekler', async () => {
    const { storage } = await renderScreen();
    await fireEvent.press(screen.getByLabelText('Aspirin ilacını aldım'));
    await waitFor(() => expect(screen.getByText('Tamamlandı')).toBeTruthy());

    await fireEvent.press(screen.getByRole('button', { name: 'Geri al' }));

    await waitFor(() => expect(storage.doseLogs).toEqual([]));
    expect(storage.medications[0]?.stock).toBe(10);
    expect(router.back).toHaveBeenCalled();
  });

  it('10 saniye sonra hızlı düğme kalkar; gün içinde onay penceresiyle geri alınır', async () => {
    const { storage } = await renderScreen();
    await fireEvent.press(screen.getByLabelText('Aspirin ilacını aldım'));
    await waitFor(() => expect(screen.getByText('Tamamlandı')).toBeTruthy());
    await act(async () => {
      jest.advanceTimersByTime(10_000);
    });

    await fireEvent.press(screen.getByRole('button', { name: 'Geri al' }));
    expect(storage.doseLogs).toHaveLength(1);
    expect(screen.getByText('Bu dozu alınmadı olarak işaretlemek istiyor musunuz?')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Evet, geri al' }));

    await waitFor(() => expect(storage.doseLogs).toEqual([]));
  });

  it('önceki günün kaydı geri alınamaz', async () => {
    mockParams.time = '08:00';
    const old = {
      id: 'ilac1_2026-11-15_08:00',
      medicationId: 'ilac1',
      date: '2026-11-15',
      time: '08:00',
      takenAt: new Date(2026, 10, 15, 8).toISOString(),
    };
    const original = mockParams.date;
    mockParams.date = '2026-11-15';
    try {
      await renderScreen([old]);
      expect(screen.getByText('Tamamlandı')).toBeTruthy();
      expect(screen.queryByRole('button', { name: 'Geri al' })).toBeNull();
    } finally {
      mockParams.date = original;
    }
  });

  it('"Bu dozu atla" onay penceresiyle atlar; stok değişmez, atlama geri alınabilir', async () => {
    const { storage } = await renderScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Bu dozu atla' }));
    expect(screen.getByText('Bu dozu atlamak istiyor musunuz?')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Evet, atla' }));

    await waitFor(() => expect(screen.getByText('Bu doz atlandı')).toBeTruthy());
    expect(storage.doseLogs).toEqual([expect.objectContaining({ status: 'skipped' })]);
    expect(storage.medications[0]?.stock).toBe(10);

    await fireEvent.press(screen.getByRole('button', { name: 'Atlamayı geri al' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Evet, geri al' }));
    await waitFor(() => expect(storage.doseLogs).toEqual([]));
  });
});

describe('İlaç zamanı: "Dinle"', () => {
  it('"Dinle" ilacı ve dozun saatini okutur', async () => {
    await renderScreen();
    await fireEvent.press(screen.getByLabelText('Aspirin, saat 08:00 dozunu sesli dinle'));
    expect(mockListen).toHaveBeenCalledWith(expect.objectContaining({ name: 'Aspirin' }), '08:00');
  });
});
