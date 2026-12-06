import { useLocalSearchParams } from 'expo-router';

import { LabDetailScreen } from '@/components/labs/lab-detail-screen';
import { OWN_LAB_ROUTES } from '@/components/labs/lab-routes';
import { useAuth } from '@/hooks/useAuth';

export default function LabDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile } = useAuth();
  return <LabDetailScreen id={id} routes={OWN_LAB_ROUTES} simple={profile?.role === 'sade'} />;
}
