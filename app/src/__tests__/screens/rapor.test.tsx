import { fireEvent, render, screen } from '@testing-library/react-native';

import ReportScreen from '@/app/rapor';

const mockReport = {
  choice: 'month' as string,
  choose: jest.fn(),
  period: { from: '2026-11-06', to: '2026-12-05' },
  periodError: null as string | null,
  canCreate: true,
  custom: {
    from: { text: '06.11.2026', onChange: jest.fn(), onToday: jest.fn(), error: undefined },
    to: {
      text: '10.12.2026',
      onChange: jest.fn(),
      onToday: jest.fn(),
      error: undefined as string | undefined,
    },
  },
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
    Object.assign(mockReport, {
      choice: 'month',
      periodError: null,
      canCreate: true,
      busy: false,
      error: null,
    });
    mockReport.custom.to.error = undefined;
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
    expect(screen.queryByLabelText('Başlangıç tarihi')).toBeNull();
  });

  it('özel dönemde ortak tarih alanları (rakam, Bugün); hata varsa düğme pasif', async () => {
    Object.assign(mockReport, {
      choice: 'custom',
      periodError: 'Bitiş tarihi bugünden sonra olamaz.',
      canCreate: false,
    });
    await render(<ReportScreen />);
    expect(screen.getByDisplayValue('06.11.2026')).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText('Başlangıç tarihi'), '01102026');
    expect(mockReport.custom.from.onChange).toHaveBeenCalledWith('01102026');
    await fireEvent.press(screen.getByRole('button', { name: 'Bitiş tarihini bugün yap' }));
    expect(mockReport.custom.to.onToday).toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: /(gün|ay) (geri|ileri) al/ })).toBeNull();
    expect(screen.getByText('Bitiş tarihi bugünden sonra olamaz.')).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'PDF oluştur ve paylaş' }).props.accessibilityState,
    ).toMatchObject({ disabled: true });
  });

  it('tarih alanının kendi uyarısı altında yazar', async () => {
    Object.assign(mockReport, { choice: 'custom', canCreate: false });
    mockReport.custom.to.error = 'Bu tarih takvimde yok. Gün ve ayı kontrol edin.';
    await render(<ReportScreen />);
    expect(screen.getByText('Bu tarih takvimde yok. Gün ve ayı kontrol edin.')).toBeTruthy();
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
