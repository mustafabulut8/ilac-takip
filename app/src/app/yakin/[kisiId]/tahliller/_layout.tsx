import { Stack, useLocalSearchParams } from 'expo-router';

import { FamilyLabsProvider } from '@/context/family-labs';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useOnline } from '@/hooks/useOnline';

/**
 * Aile üyesinin yakını için tahlil ekranları (ADR-041, ADR-043). Veri yakının sunucudaki
 * tahlilleridir; ekleme, değiştirme ve silme internet ister; aile yakının bütün tahlillerini değiştirebilir.
 */
export default function FamilyLabsLayout() {
  const { kisiId } = useLocalSearchParams<{ kisiId: string }>();
  const { session } = useAuth();
  const online = useOnline();
  return (
    <FamilyLabsProvider patientId={kisiId} caregiverId={session?.user.id ?? ''} online={online}>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background },
        }}>
        <Stack.Screen name="ekle" options={{ gestureEnabled: false }} />
        <Stack.Screen name="[id]/sayfa" options={{ animation: 'fade' }} />
      </Stack>
    </FamilyLabsProvider>
  );
}
