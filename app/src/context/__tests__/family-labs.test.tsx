import { renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';

import { makeLab } from '@/test-utils/lab-fakes';

import { FamilyLabsProvider } from '../family-labs';
import { useLabResults } from '../lab-results';

const mockLoad = jest.fn();
const mockFor = jest.fn((_patientId: string, _caregiverId: string) => ({ load: mockLoad }));
jest.mock('@/services', () => ({
  familyLabServicesFor: (patientId: string, caregiverId: string) => mockFor(patientId, caregiverId),
  labFileLocator: { uriOf: jest.fn() },
  labShareService: {},
}));

const mine = makeLab('a', { createdBy: 'aile' });
const patients = makeLab('b', { createdBy: null });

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
  it('yakının tahlilleri aile üyesi adına kurulur; yalnızca kendi eklediği değiştirilebilir', async () => {
    const { result } = await renderWith(true);
    await waitFor(() => expect(result.current.labs).toHaveLength(2));
    expect(mockFor).toHaveBeenCalledWith('fatma', 'aile');
    expect(result.current.canEdit(mine)).toBe(true);
    expect(result.current.canEdit(patients)).toBe(false);
    expect(result.current.unsent).toEqual(new Set());
  });

  it('internet gidince hiçbiri değiştirilemez; tahliller yeniden okunmaz', async () => {
    const { result, goOnline } = await renderWith(true);
    await waitFor(() => expect(result.current.isLoaded).toBe(true));
    await goOnline(false);
    expect(result.current.canEdit(mine)).toBe(false);
    expect(mockLoad).toHaveBeenCalledTimes(1);
  });
});
