import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useFamilyDashboard } from '../useFamilyDashboard';
import { useOnline } from '../useOnline';

const LINK = (personId: string) => ({
  id: `l-${personId}`,
  personId,
  name: personId,
  role: 'sade',
  relationLabel: 'Annem',
  createdAt: '',
});
const mockLinks = { links: [LINK('fatma'), LINK('ali')], error: null, reload: jest.fn() };
const mockSnapshot = jest.fn();
const mockSummarize = jest.fn();
const realtime: Record<string, () => void> = {};
const mockStop = jest.fn();
let mockNetworkListener: (online: boolean) => void = () => {};
let mockReconnect: () => void = () => {};

const mockFocus: { callback?: () => void } = {};
jest.mock('expo-router', () => ({
  useFocusEffect: (callback: () => void) => {
    mockFocus.callback = callback;
  },
}));
jest.mock('@/hooks/useCareLinks', () => ({ useCareLinks: () => mockLinks }));
jest.mock('@/services', () => ({
  familyDashboard: {
    snapshotOf: (id: string) => mockSnapshot(id),
    summarize: (snapshot: object, now: Date) => mockSummarize(snapshot, now),
  },
  realtimeMedicationChanges: {
    subscribe: (id: string, onChange: () => void) => {
      realtime[id] = onChange;
      return mockStop;
    },
  },
  connectivity: {
    current: () => false,
    subscribe: (listener: (online: boolean) => void) => {
      mockNetworkListener = listener;
      return jest.fn();
    },
    onReconnect: (listener: () => void) => {
      mockReconnect = listener;
      return jest.fn();
    },
  },
}));

describe('useFamilyDashboard', () => {
  beforeEach(() => {
    mockSnapshot
      .mockReset()
      .mockImplementation(async (id: string) => ({ id, fetchedAt: '2026-12-06T18:40:00.000Z' }));
    mockSummarize.mockReset().mockImplementation((snapshot: object) => snapshot);
  });

  it('her yakın için ayrı özet; biri alınamazsa yalnız o kart hata gösterir', async () => {
    mockSnapshot.mockImplementation(async (id: string) => {
      if (id === 'ali') throw new Error('ağ');
      return { id };
    });
    const { result } = await renderHook(() => useFamilyDashboard());
    await waitFor(() =>
      expect(result.current.people?.map((person) => person.summary)).toEqual([
        expect.objectContaining({ id: 'fatma' }),
        'error',
      ]),
    );
  });

  it('sunucuda değişiklik olunca (Realtime) özetler, ekrana dönünce bağlantılar yeniden okunur', async () => {
    const { result, unmount } = await renderHook(() => useFamilyDashboard());
    await waitFor(() =>
      expect(result.current.people?.[0]?.summary).toEqual(expect.objectContaining({ id: 'fatma' })),
    );
    const before = mockSnapshot.mock.calls.length;
    await act(async () => realtime.fatma?.());
    await waitFor(() => expect(mockSnapshot.mock.calls.length).toBeGreaterThan(before));
    await act(async () => mockFocus.callback?.());
    expect(mockLinks.reload).toHaveBeenCalled();
    await unmount();
    expect(mockStop).toHaveBeenCalled();
  });

  it('internet geri gelince bağlantılar ve özetler yeniden okunur (hata kartı kalmaz)', async () => {
    mockSnapshot.mockRejectedValue(new Error('ağ'));
    const { result } = await renderHook(() => useFamilyDashboard());
    await waitFor(() => expect(result.current.people?.[0]?.summary).toBe('error'));
    mockLinks.reload.mockClear();
    mockSnapshot.mockImplementation(async (id: string) => ({ id }));

    await act(async () => mockReconnect());
    expect(mockLinks.reload).toHaveBeenCalled();
    await waitFor(() =>
      expect(result.current.people?.[0]?.summary).toEqual(expect.objectContaining({ id: 'fatma' })),
    );
  });
});

describe('useFamilyDashboard: çevrimdışı ve saat ilerleyince', () => {
  beforeEach(() => {
    mockSnapshot
      .mockReset()
      .mockImplementation(async (id: string) => ({ id, fetchedAt: '2026-12-06T18:40:00.000Z' }));
    mockSummarize
      .mockReset()
      .mockImplementation((snapshot: object, now: Date) => ({ ...snapshot, at: now.getTime() }));
  });
  afterEach(() => jest.useRealTimers());

  it('yeniden okuma başarısız olursa son bilinen veri kalır; durumlar saatle yeniden hesaplanır', async () => {
    jest.useFakeTimers({ now: new Date('2026-12-06T18:40:00.000Z') });
    const { result } = await renderHook(() => useFamilyDashboard());
    await waitFor(() => expect(result.current.people?.[0]?.summary).toBeTruthy());
    expect(result.current.lastUpdated).toBe('2026-12-06T18:40:00.000Z');

    // İnternet koptu: yeniden okuma başarısız, kart hataya dönmez.
    mockSnapshot.mockRejectedValue(new Error('ağ yok'));
    await act(async () => realtime.fatma?.());
    const first = (result.current.people?.[0]?.summary as unknown as { at: number }).at;

    // Sunucuya sorulmadan saat ilerler: özet yeni saatle hesaplanır.
    await act(async () => jest.advanceTimersByTime(30 * 60 * 1000));
    const summary = result.current.people?.[0]?.summary as unknown as { id: string; at: number };
    expect(summary.id).toBe('fatma');
    expect(summary.at).toBeGreaterThan(first);
    expect(result.current.lastUpdated).toBe('2026-12-06T18:40:00.000Z');
  });
});

describe('useOnline', () => {
  it('ilk durumu okur ve değişiklikleri izler', async () => {
    const { result } = await renderHook(() => useOnline());
    await waitFor(() => expect(result.current).toBe(false));
    await act(async () => mockNetworkListener(true));
    expect(result.current).toBe(true);
  });
});
