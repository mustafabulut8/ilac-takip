import { useLocalSearchParams } from 'expo-router';

import { LabEditScreen } from '@/components/labs/lab-edit-screen';

export default function FamilyLabEditRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <LabEditScreen id={id} />;
}
