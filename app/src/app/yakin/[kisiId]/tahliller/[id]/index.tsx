import { useLocalSearchParams } from 'expo-router';

import { LabDetailScreen } from '@/components/labs/lab-detail-screen';
import { familyLabRoutes } from '@/components/labs/lab-routes';
import { OFFLINE_MESSAGE } from '@/components/needs-internet';
import { useAuth } from '@/hooks/useAuth';
import { useCareSubject } from '@/hooks/useCareSubject';
import { labDeleteTitle } from '@/utils/lab-library';

/**
 * Aile: tahlil detayı. Yakının bütün tahlillerini internet varken değiştirir ve siler;
 * başkasının eklediğini silerken kimin eklediği sorulur (ADR-041).
 */
export default function FamilyLabDetailRoute() {
  const { kisiId, id } = useLocalSearchParams<{ kisiId: string; id: string }>();
  const { session } = useAuth();
  const subject = useCareSubject();
  const people = {
    selfId: session?.user.id ?? '',
    patientId: kisiId,
    patientName: subject?.name ?? '',
  };
  return (
    <LabDetailScreen
      id={id}
      routes={familyLabRoutes(kisiId)}
      readOnlyNote={OFFLINE_MESSAGE}
      deleteTitleOf={(lab) => labDeleteTitle(lab, people)}
    />
  );
}
