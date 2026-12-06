import { useLocalSearchParams } from 'expo-router';

import { LabPageScreen } from '@/components/labs/lab-page-screen';

/** Tam ekran sayfa; `i` sayfanın sırası (0'dan). */
export default function LabPageRoute() {
  const { id, i } = useLocalSearchParams<{ id: string; i?: string }>();
  return <LabPageScreen id={id} index={Number(i ?? 0) || 0} />;
}
