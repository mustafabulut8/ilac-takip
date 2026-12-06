import { fireEvent, render, screen } from '@testing-library/react-native';

import ReportScreen from '@/app/rapor';

const mockReport = {
  choice: 'month' as string,
  choose: jest.fn(),
  period: { from: '2026-11-06', to: '2026-12-05' },
  periodError: null as string | null,
  shift: jest.fn(),
  create: jest.fn(),
  busy: false,
  error: null as string | null,
};
jest.mock('@/hooks/useAdherenceReport', () => ({ useAdherenceReport: () => mockReport }));
const mockSubject = { value: null as { patientId: string; name: string } | null };
jest.mock('@/hooks/useCareSubject', () => ({ useCareSubject: () => mockSubject.value }));
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('Doktor için rapor', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    Object.assign(mockReport, { choice: 'month', periodError: null, busy: false, error: null });
    mockSubject.value = null;
  });

  it('dönem seçenekleri, seçili dönemin tarihleri ve oluştur düğmesi', async () => {
    await render(<ReportScreen />);
    expect(screen.getByText('Doktor için rapor')).toBeTruthy();
    expect(screen.getByRole('radio', { name: /^Son 30 gün/ }).props.accessibilityState).toEqual({
      checked: true,
    });
    expect(screen.getByText('6 Kasım 2026 – 5 Aralık 2026')).toBeTruthy();
    await fireEvent.press(screen.getByRole('radio', { name: /^Son 3 ay/ }));
    expect(mockReport.choose).toHaveBeenCalledWith('quarter');
    await fireEvent.press(screen.getByRole('button', { name: 'PDF oluştur ve paylaş' }));
    expect(mockReport.create).toHaveBeenCalled();
    expect(screen.queryByText('Başlangıç')).toBeNull();
  });

  it('özel dönemde başlangıç ve bitiş adımlayıcıları; hata varsa düğme pasif', async () => {
    Object.assign(mockReport, {
      choice: 'custom',
      periodError: 'Bitiş tarihi bugünden sonra olamaz.',
    });
    await render(<ReportScreen />);
    expect(screen.getByText('Başlangıç')).toBeTruthy();
    expect(screen.getByText('Bitiş')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Başlangıcı 1 ay geri al' }));
    expect(mockReport.shift).toHaveBeenCalledWith('from', 'month', -1);
    await fireEvent.press(screen.getByRole('button', { name: 'Bitişi 1 gün ileri al' }));
    expect(mockReport.shift).toHaveBeenCalledWith('to', 'day', 1);
    expect(screen.getByText('Bitiş tarihi bugünden sonra olamaz.')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'PDF oluştur ve paylaş' }).props.accessibilityState,
    ).toMatchObject({ disabled: true });
  });

  it('hazırlanırken ve hata olunca', async () => {
    Object.assign(mockReport, {
      busy: true,
      error: 'Rapor hazırlanamadı. Lütfen yeniden deneyin.',
    });
    await render(<ReportScreen />);
    expect(screen.getByRole('button', { name: 'Rapor hazırlanıyor' })).toBeTruthy();
    expect(screen.getByText('Rapor hazırlanamadı. Lütfen yeniden deneyin.')).toBeTruthy();
  });

  it('aile ekranında başlık yakının adıyla', async () => {
    mockSubject.value = { patientId: 'fatma', name: 'Fatma Bulut' };
    await render(<ReportScreen />);
    expect(screen.getByText('Fatma Bulut için rapor')).toBeTruthy();
  });
});
