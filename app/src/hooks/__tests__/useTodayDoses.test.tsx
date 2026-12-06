import { act, renderHook, waitFor } from '@testing-library/react-native';

import { makeMedication } from '@/test-utils/fakes';
import { makeMedicationsHarness } from '@/test-utils/providers';

import { useTodayDoses } from '../useTodayDoses';

jest.mock('@/services', () => {
  const { DoseCalculator } = jest.requireActual('@/services/DoseCalculator');
  return { doseCalculator: new DoseCalculator() };
});

afterEach(() => jest.useRealTimers());

describe('useTodayDoses: ekran açıkken saat ilerleyince', () => {
  it('bekleyen doz, veri değişmeden 30 dakika sonra "kaçırıldı" olur', async () => {
    const start = new Date(2026, 11, 6, 20, 40);
    jest.useFakeTimers({ now: start });
    const harness = makeMedicationsHarness([makeMedication({ id: 'seker', times: ['20:35'] })], {
      now: () => new Date(),
    });
    const { result } = await renderHook(() => useTodayDoses(), { wrapper: harness.wrapper });
    await waitFor(() => expect(result.current.doses).toHaveLength(1));
    expect(result.current.doses[0]?.status).toBe('bekliyor');

    await act(async () => jest.advanceTimersByTime(30 * 60 * 1000));
    expect(result.current.doses[0]?.status).toBe('kacirildi');
  });
});
