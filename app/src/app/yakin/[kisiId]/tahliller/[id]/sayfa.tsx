import { useLocalSearchParams } from 'expo-router';

import { LabPageScreen } from '@/components/labs/lab-page-screen';

/** Tam ekran sayfa; dosya sunucudan önbelleğe iner (ADR-043). */
export default function FamilyLabPageRoute() {
  const { id, i } = useLocalSearchParams<{ id: string; i?: string }>();
  return <LabPageScreen id={id} index={Number(i ?? 0) || 0} />;
}
