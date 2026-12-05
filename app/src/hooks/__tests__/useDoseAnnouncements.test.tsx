import { renderHook } from '@testing-library/react-native';

import { useDoseAnnouncements } from '../useDoseAnnouncements';

const mockSubscribe = jest.fn();
const mockAnnounce = jest.fn();
let mockMedications: { id: string }[] = [{ id: 'ilac1' }];

jest.mock('@/services', () => ({
  notificationService: {
    subscribeToDoseArrivals: (listener: unknown) => mockSubscribe(listener),
  },
  doseAnnouncer: {
    announce: (target: unknown, medications: unknown) => mockAnnounce(target, medications),
  },
}));
jest.mock('@/hooks/useMedications', () => ({
  useMedications: () => ({ medications: mockMedications }),
}));

describe('useDoseAnnouncements', () => {
  it('veri yüklenince dinler; gelen dozu güncel ilaç listesiyle okutur; çıkınca bırakır', async () => {
    const stop = jest.fn();
    mockSubscribe.mockReturnValue(stop);
    const hook = await renderHook(
      ({ loaded }: { loaded: boolean }) => useDoseAnnouncements(loaded),
      { initialProps: { loaded: false } },
    );
    expect(mockSubscribe).not.toHaveBeenCalled();

    await hook.rerender({ loaded: true });
    mockMedications = [{ id: 'ilac1' }, { id: 'ilac2' }];
    await hook.rerender({ loaded: true });
    // İlaç listesi değişince yeniden abone olunmaz.
    expect(mockSubscribe).toHaveBeenCalledTimes(1);

    const onArrive = mockSubscribe.mock.calls[0][0];
    onArrive({ medicationId: 'ilac2', time: '08:00' });
    expect(mockAnnounce).toHaveBeenCalledWith(
      { medicationId: 'ilac2', time: '08:00' },
      mockMedications,
    );

    await hook.unmount();
    expect(stop).toHaveBeenCalled();
  });
});
