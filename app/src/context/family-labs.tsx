import { type ReactNode, useMemo } from 'react';

import { familyLabServicesFor, labFileLocator, labShareService } from '@/services';
import { canFamilyEditLab } from '@/utils/lab-library';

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
  const services = useMemo<LabResultsServices>(
    () => ({
      labs: familyLabServicesFor(patientId, caregiverId),
      locator: labFileLocator,
      sharing: labShareService,
    }),
    [patientId, caregiverId],
  );
  return (
    <LabResultsProvider
      services={services}
      canEdit={(lab) => canFamilyEditLab(lab, caregiverId, online)}>
      {children}
    </LabResultsProvider>
  );
}
