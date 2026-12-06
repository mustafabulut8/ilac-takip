import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useEmailAlerts } from '../useEmailAlerts';
import { useFamilyAlerts } from '../useFamilyAlerts';
import { useReminderSettings } from '../useReminderSettings';

const mockFocus: { callback?: () => void } = {};
jest.mock('expo-router', () => ({
  useFocusEffect: (callback: () => void) => {
    mockFocus.callback = callback;
  },
}));
const mockSession = { session: { user: { id: 'aile-b' } } as { user: { id: string } } | null };
jest.mock('@/hooks/useAuth', () => ({ useAuth: () => mockSession }));
const mockMedications = [{ id: 'ilac1' }];
jest.mock('@/hooks/useMedications', () => ({
  useMedications: () => ({ medications: mockMedications }),
}));

const mockApi = {
  recent: jest.fn(),
  markSeen: jest.fn(),
  emailAlerts: jest.fn(),
  setEmailAlerts: jest.fn(),
  loadSettings: jest.fn(),
  updateSettings: jest.fn(),
  realtime: undefined as undefined | (() => void),
  stop: jest.fn(),
};
jest.mock('@/services', () => ({
  familyAlerts: {
    recent: () => mockApi.recent(),
    markSeen: (id: string) => mockApi.markSeen(id),
    emailAlerts: (id: string) => mockApi.emailAlerts(id),
    setEmailAlerts: (id: string, value: boolean) => mockApi.setEmailAlerts(id, value),
  },
  subscribeToFamilyAlerts: (_id: string, onChange: () => void) => {
    mockApi.realtime = onChange;
    return mockApi.stop;
  },
  reminderSettings: {
    load: () => mockApi.loadSettings(),
    update: (settings: unknown, medications: unknown) =>
      mockApi.updateSettings(settings, medications),
  },
}));

const alert = (deliveryId: string) => ({ deliveryId, doseId: deliveryId, kind: 'missed' });

beforeEach(() => {
  jest.clearAllMocks();
  mockSession.session = { user: { id: 'aile-b' } };
  mockApi.recent.mockResolvedValue([alert('t1'), alert('t2')]);
  mockApi.markSeen.mockResolvedValue(undefined);
  mockApi.emailAlerts.mockResolvedValue(true);
  mockApi.setEmailAlerts.mockResolvedValue(undefined);
  mockApi.loadSettings.mockResolvedValue({ secondReminder: true, sound: 'tr' });
  mockApi.updateSettings.mockResolvedValue(undefined);
});

describe('useFamilyAlerts', () => {
  it('uyarıları okur; Realtime ve ekrana dönüş yeniden okur', async () => {
    const { result } = await renderHook(() => useFamilyAlerts());
    await waitFor(() => expect(result.current.alerts).toHaveLength(2));

    mockApi.recent.mockResolvedValue([alert('t3')]);
    await act(async () => mockApi.realtime?.());
    await waitFor(() => expect(result.current.alerts).toEqual([alert('t3')]));

    await act(async () => mockFocus.callback?.());
    expect(mockApi.recent).toHaveBeenCalledTimes(3);
  });

  it('"Gördüm" uyarıyı hemen kaldırır; yazılamazsa liste yeniden okunur', async () => {
    const { result } = await renderHook(() => useFamilyAlerts());
    await waitFor(() => expect(result.current.alerts).toHaveLength(2));

    await act(async () => result.current.markSeen('t1'));
    expect(mockApi.markSeen).toHaveBeenCalledWith('t1');
    expect(result.current.alerts).toEqual([alert('t2')]);

    mockApi.markSeen.mockRejectedValue(new Error('ağ yok'));
    await act(async () => result.current.markSeen('t2'));
    await waitFor(() => expect(result.current.alerts).toHaveLength(2));
  });

  it('oturum yoksa okumaz; okuma hatası boş liste bırakır', async () => {
    mockSession.session = null;
    const { result } = await renderHook(() => useFamilyAlerts());
    expect(mockApi.recent).not.toHaveBeenCalled();
    expect(result.current.alerts).toEqual([]);

    mockSession.session = { user: { id: 'aile-b' } };
    mockApi.recent.mockRejectedValue(new Error('ağ yok'));
    const second = await renderHook(() => useFamilyAlerts());
    await waitFor(() => expect(mockApi.recent).toHaveBeenCalled());
    expect(second.result.current.alerts).toEqual([]);
  });
});

describe('useEmailAlerts', () => {
  it('tercihi okur ve değiştirir', async () => {
    const { result } = await renderHook(() => useEmailAlerts());
    await waitFor(() => expect(result.current.enabled).toBe(true));
    await act(() => result.current.setEnabled(false));
    expect(mockApi.setEmailAlerts).toHaveBeenCalledWith('aile-b', false);
    expect(result.current.enabled).toBe(false);
  });

  it('okuma ve yazma hatası Türkçe gösterilir', async () => {
    mockApi.emailAlerts.mockRejectedValue(new Error('ağ yok'));
    const { result } = await renderHook(() => useEmailAlerts());
    await waitFor(() =>
      expect(result.current.error).toBe('Tercih okunamadı. İnternet bağlantınızı kontrol edin.'),
    );
    mockApi.setEmailAlerts.mockRejectedValue(new Error('ağ yok'));
    await act(() => result.current.setEnabled(false));
    expect(result.current.error).toBe('Ayar kaydedilemedi. Lütfen tekrar deneyin.');
  });

  it('oturum yoksa okumaz ve yazmaz', async () => {
    mockSession.session = null;
    const { result } = await renderHook(() => useEmailAlerts());
    await act(() => result.current.setEnabled(false));
    expect(mockApi.emailAlerts).not.toHaveBeenCalled();
    expect(mockApi.setEmailAlerts).not.toHaveBeenCalled();
  });
});

describe('useReminderSettings', () => {
  it('ayarı okur; değişince ilaç listesiyle kaydeder', async () => {
    const { result } = await renderHook(() => useReminderSettings());
    await waitFor(() =>
      expect(result.current.settings).toEqual({ secondReminder: true, sound: 'tr' }),
    );
    await act(() => result.current.setSecondReminder(false));
    expect(mockApi.updateSettings).toHaveBeenCalledWith(
      { secondReminder: false, sound: 'tr' },
      mockMedications,
    );
    expect(result.current.settings).toEqual({ secondReminder: false, sound: 'tr' });
  });

  it('bildirim sesi değişince diğer ayar korunarak kaydedilir', async () => {
    const { result } = await renderHook(() => useReminderSettings());
    await waitFor(() => expect(result.current.settings).not.toBeNull());
    await act(() => result.current.setSound('en'));
    expect(mockApi.updateSettings).toHaveBeenCalledWith(
      { secondReminder: true, sound: 'en' },
      mockMedications,
    );
    expect(result.current.settings).toEqual({ secondReminder: true, sound: 'en' });
  });

  it('kayıt hatası Türkçe gösterilir, ayar değişmez', async () => {
    mockApi.updateSettings.mockRejectedValue(new Error('disk'));
    const { result } = await renderHook(() => useReminderSettings());
    await waitFor(() => expect(result.current.settings).not.toBeNull());
    await act(() => result.current.setSecondReminder(false));
    expect(result.current.error).toBe('Ayar kaydedilemedi. Lütfen tekrar deneyin.');
    expect(result.current.settings).toEqual({ secondReminder: true, sound: 'tr' });
  });
});
