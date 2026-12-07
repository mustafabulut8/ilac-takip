import { useLocalSearchParams } from 'expo-router';

import { LabAddScreen } from '@/components/labs/lab-add-screen';
import { familyLabRoutes } from '@/components/labs/lab-routes';
import { useCareSubject } from '@/hooks/useCareSubject';

/** Aile: yakın için tahlil ekle; dosya yüklenince bu telefondaki kopya silinir (ADR-043). */
export default function FamilyAddLabScreen() {
  const { kisiId } = useLocalSearchParams<{ kisiId: string }>();
  const subject = useCareSubject();
  return <LabAddScreen routes={familyLabRoutes(kisiId)} subtitle={`${subject?.name ?? ''} için`} />;
}
