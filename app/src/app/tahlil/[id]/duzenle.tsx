import { useLocalSearchParams } from 'expo-router';

import { LabEditScreen } from '@/components/labs/lab-edit-screen';
import { useAuth } from '@/hooks/useAuth';

/** Tahlil bilgilerini düzenle; sade modda aynı form büyük yazılı ve yalnızca tarihli. */
export default function LabEditRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  return <LabEditScreen id={id} simple={profile?.role === 'sade'} />;
}
