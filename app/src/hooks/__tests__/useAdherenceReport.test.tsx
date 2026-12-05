import { act, renderHook } from '@testing-library/react-native';

import { useAdherenceReport } from '../useAdherenceReport';

const mockNow = new Date(2026, 11, 5, 15, 0);
jest.mock('@/hooks/useNow', () => ({ useNow: () => mockNow }));
const mockSubject = { value: null as { patientId: string; name: string } | null };
jest.mock('@/hooks/useCareSubject', () => ({ useCareSubject: () => mockSubject.value }));
jest.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ profile: { name: 'ayşe yılmaz' } }) }));
const mockOwnData = { medications: [{ id: 'yerel' }], doseLogs: [], archived: [] };
jest.mock('@/hooks/useMedications', () => ({ useMedications: () => mockOwnData }));

const mockBuild = jest.fn();
const mockShare = jest.fn();
const mockFamilyData = jest.fn();
jest.mock('@/services', () => ({
  adherenceReports: { build: (input: unknown) => mockBuild(input) },
  reportExporter: { share: (html: string, title: string) => mockShare(html, title) },
  familyReportData: (id: string, from: string) => mockFamilyData(id, from),
}));
jest.mock('@/utils/report-html', () => ({ reportHtml: () => '<html>rapor</html>' }));

beforeEach(() => {
  jest.clearAllMocks();
  mockSubject.value = null;
  mockBuild.mockReturnValue({ patientName: 'Ayşe Yılmaz' });
  mockShare.mockResolvedValue(undefined);
  mockFamilyData.mockResolvedValue({ medications: [{ id: 'sunucu' }], doseLogs: [], archived: [] });
});

describe('useAdherenceReport', () => {
  it('varsayılan son 30 gün; kendi verisiyle raporu oluşturup paylaşır', async () => {
    const { result } = await renderHook(() => useAdherenceReport());
    expect(result.current.period).toEqual({ from: '2026-11-06', to: '2026-12-05' });
    await act(() => result.current.create());
    expect(mockBuild).toHaveBeenCalledWith({
      patientName: 'ayşe yılmaz',
      ...mockOwnData,
      period: { from: '2026-11-06', to: '2026-12-05' },
      now: mockNow,
    });
    expect(mockShare).toHaveBeenCalledWith('<html>rapor</html>', 'İlaç kullanım raporu');
  });

  it('aile: yakının verisi dönemin başından sunucudan okunur', async () => {
    mockSubject.value = { patientId: 'fatma', name: 'Fatma Bulut' };
    const { result } = await renderHook(() => useAdherenceReport());
    await act(() => result.current.choose('week'));
    await act(() => result.current.create());
    expect(mockFamilyData).toHaveBeenCalledWith('fatma', '2026-11-29');
    expect(mockBuild).toHaveBeenCalledWith(
      expect.objectContaining({ patientName: 'Fatma Bulut', medications: [{ id: 'sunucu' }] }),
    );
  });

  it('özel dönem: adımlayıcı tarihleri değiştirir; hatalı dönemde rapor oluşmaz', async () => {
    const { result } = await renderHook(() => useAdherenceReport());
    await act(() => result.current.choose('custom'));
    await act(() => result.current.shift('to', 'day', 1));
    expect(result.current.period.to).toBe('2026-12-06');
    expect(result.current.periodError).toBe('Bitiş tarihi bugünden sonra olamaz.');
    await act(() => result.current.create());
    expect(mockBuild).not.toHaveBeenCalled();

    await act(() => result.current.shift('to', 'day', -1));
    await act(() => result.current.shift('from', 'month', -1));
    expect(result.current.period).toEqual({ from: '2026-10-06', to: '2026-12-05' });
    expect(result.current.periodError).toBeNull();
  });

  it('paylaşma başarısızsa Türkçe hata', async () => {
    mockShare.mockRejectedValue(new Error('yazdırma hatası'));
    const { result } = await renderHook(() => useAdherenceReport());
    await act(() => result.current.create());
    expect(result.current.error).toBe('Rapor hazırlanamadı. Lütfen yeniden deneyin.');
  });
});
