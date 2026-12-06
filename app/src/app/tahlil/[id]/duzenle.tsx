import { useLocalSearchParams } from 'expo-router';

import { LabEditScreen } from '@/components/labs/lab-edit-screen';

export default function LabEditRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <LabEditScreen id={id} />;
}
