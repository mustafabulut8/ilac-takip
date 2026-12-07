import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { makeLab } from '@/test-utils/lab-fakes';

import { FamilyLabsProvider } from '../family-labs';
import { useLabResults } from '../lab-results';

const mockLoad = jest.fn();
const mockFor = jest.fn((_patientId: string, _caregiverId: string) => ({ load: mockLoad }));
const mockRealtime: Record<string, () => void> = {};
jest.mock('@/services', () => ({
  realtimeMedicationChanges: {
    subscribe: (ownerId: string, onChange: () => void) => {
      mockRealtime[ownerId] = onChange;
      return () => delete mockRealtime[ownerId];
    },
  },
  familyLabServicesFor: (patientId: string, caregiverId: string) => mockFor(patientId, caregiverId),
  labFileLocator: { uriOf: jest.fn() },
  labShareService: {},
}));

const mine = makeLab('a', { createdBy: 'aile' });
const patients = makeLab('b', { createdBy: 'fatma' });

beforeEach(() => {
  jest.clearAllMocks();
  mockLoad.mockResolvedValue({ items: [mine, patients], warnings: [] });
});

async function renderWith(online: boolean) {
  let current = online;
  const wrapper = ({ children }: { children: ReactNode }) => (
    <FamilyLabsProvider patientId="fatma" caregiverId="aile" online={current}>
      {children}
    </FamilyLabsProvider>
  );
  const hook = await renderHook(() => useLabResults(), { wrapper });
  return {
    ...hook,
    goOnline: async (next: boolean) => {
      current = next;
      await hook.rerender({});
    },
  };
}

describe('FamilyLabsProvider (ADR-041, ADR-043)', () => {
  it('yakının tahlilleri aile üyesi adına kurulur; hastanınki dahil hepsi değiştirilebilir', async () => {
    const { result } = await renderWith(true);
    await waitFor(() => expect(result.current.labs).toHaveLength(2));
    expect(mockFor).toHaveBeenCalledWith('fatma', 'aile');
    expect(result.current.canEdit(mine)).toBe(true);
    expect(result.current.canEdit(patients)).toBe(true);
    expect(result.current.unsent).toEqual(new Set());
  });

  it('internet gidince hiçbiri değiştirilemez; tahliller yeniden okunmaz', async () => {
    const { result, goOnline } = await renderWith(true);
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    await goOnline(false);
    expect(result.current.canEdit(mine)).toBe(false);
    expect(result.current.canEdit(patients)).toBe(false);
    expect(mockLoad).toHaveBeenCalledTimes(1);
  });

  it('hasta bir tahlili silince (Realtime) aile listesinden de kalkar', async () => {
    const { result } = await renderWith(true);
    await waitFor(() => expect(result.current.labs).toHaveLength(2));
    mockLoad.mockResolvedValue({ items: [mine], warnings: [] });
    await act(async () => mockRealtime.fatma?.());
    await waitFor(() => expect(result.current.labs.map((lab) => lab.id)).toEqual(['a']));
  });
});
