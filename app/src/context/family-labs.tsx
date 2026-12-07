import { type ReactNode, useMemo } from 'react';

import type { LabResult } from '@/models';
import {
  familyLabServicesFor,
  labFileLocator,
  labShareService,
  realtimeMedicationChanges,
} from '@/services';
import { canFamilyEditLab } from '@/utils/lab-library';
import { logger } from '@/utils/logger';

import { LabResultsProvider, type LabResultsServices } from './lab-results';

/**
 * Aile üyesinin yakını için tahliller (ADR-041, ADR-043): mevcut `LabResultsProvider`
 * yakının sunucudaki tahlilleriyle kurulur. Kuyruk ve "Gönderilmedi" yoktur; değişiklik
 * doğrudan sunucuya gider. Aile yalnızca kendi eklediğini, internet varken değiştirir.
 */
export function FamilyLabsProvider({
  patientId,
  caregiverId,
  online,
  children,
}: {
  patientId: string;
  caregiverId: string;
  online: boolean;
  children: ReactNode;
}) {
  const services = useMemo<LabResultsServices>(() => {
    const labs = familyLabServicesFor(patientId, caregiverId);
    return {
      labs,
      locator: labFileLocator,
      sharing: labShareService,
      // Yakını (ya da başka aile üyesi) bir tahlili ekleyince, değiştirince veya silince
      // liste sunucudan yeniden okunur (Realtime).
      changes: {
        subscribe: (listener: (next: LabResult[]) => void) =>
          realtimeMedicationChanges.subscribe(patientId, () => {
            labs
              .load()
              .then((loaded) => listener(loaded.items))
              .catch((error) => logger.warn('Yakının tahlilleri yenilenemedi:', error));
          }),
      },
    };
  }, [patientId, caregiverId]);
  return (
    <LabResultsProvider
      services={services}
      canEdit={(lab) => canFamilyEditLab(lab, caregiverId, online)}>
      {children}
    </LabResultsProvider>
  );
}
