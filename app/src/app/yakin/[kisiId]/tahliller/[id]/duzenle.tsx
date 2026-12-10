import { useLocalSearchParams } from 'expo-router';

import { LabEditScreen } from '@/components/labs/lab-edit-screen';
import { OFFLINE_MESSAGE } from '@/components/needs-internet';
import { useOnline } from '@/hooks/useOnline';

/** Aile: tahlil bilgilerini düzenleme; internet yokken nedeni yazar ve kaydetmez. */
export default function FamilyLabEditRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const online = useOnline();
  return <LabEditScreen id={id} blockedNote={online ? null : OFFLINE_MESSAGE} />;
}
