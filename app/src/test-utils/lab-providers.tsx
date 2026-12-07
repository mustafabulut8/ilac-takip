import type { ReactNode } from 'react';

import { LabResultsProvider, type LabResultsServices } from '@/context/lab-results';
import type { LabResult } from '@/models';
import { LabResultService } from '@/services/LabResultService';

import { FakeLabFiles, FakeLabSharing, MemoryLabResults } from './lab-fakes';

/**
 * Kanca ve ekran testleri için gerçek `LabResultService`, bellekte depo ve sahte dosyalarla
 * kurulmuş sağlayıcı.
 */
export function makeLabHarness(
  labs: LabResult[],
  {
    now = () => new Date(2026, 11, 6, 15, 0),
    canEdit,
    unsent = [],
  }: {
    now?: () => Date;
    canEdit?: (lab: LabResult) => boolean;
    /** Kuyrukta bekleyen tahliller ("Gönderilmedi"). */
    unsent?: string[];
  } = {},
) {
  const repository = new MemoryLabResults();
  repository.items = labs;
  const files = new FakeLabFiles();
  let next = 0;
  const service = new LabResultService(repository, files, now, {
    newId: () => `yeni${++next}`,
    author: null,
  });
  const sharing = new FakeLabSharing();
  const services: LabResultsServices = {
    sharing,
    labs: service,
    locator: { uriOf: async (lab, file, which) => `file:///${lab.id}/${file.id}-${which}` },
    canEdit,
    pending: {
      pendingIds: async () => new Set(unsent),
      subscribePending: () => () => undefined,
    },
  };
  const wrapper = ({ children }: { children: ReactNode }) => (
    <LabResultsProvider services={services}>{children}</LabResultsProvider>
  );
  return { repository, files, sharing, services, wrapper };
}
