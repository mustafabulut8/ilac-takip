import { useLocalSearchParams } from 'expo-router';

import { LabDetailScreen } from '@/components/labs/lab-detail-screen';
import { familyLabRoutes } from '@/components/labs/lab-routes';
import { OFFLINE_MESSAGE } from '@/components/needs-internet';
import { useOnline } from '@/hooks/useOnline';

/** Aile: tahlil detayı; yalnızca kendi eklediğini ve internet varken değiştirir. */
export default function FamilyLabDetailRoute() {
  const { kisiId, id } = useLocalSearchParams<{ kisiId: string; id: string }>();
  const online = useOnline();
  return (
    <LabDetailScreen
      id={id}
      routes={familyLabRoutes(kisiId)}
      readOnlyNote={
        online
          ? 'Bu tahlili siz eklemediğiniz için yalnızca görüntüleyebilirsiniz.'
          : OFFLINE_MESSAGE
      }
    />
  );
}
