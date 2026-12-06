import { Stack } from 'expo-router';

import { Colors } from '@/constants/theme';

/** Tahlil ekranları (sade listesi, ekle, detay, düzenle, tam ekran sayfa). */
export default function LabLayout() {
  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: Colors.background } }}>
      {/* Eklerken kaydırarak geri çıkış, çekilen sayfaları sormadan kaybettirirdi. */}
      <Stack.Screen name="ekle" options={{ gestureEnabled: false }} />
      <Stack.Screen name="[id]/sayfa" options={{ animation: 'fade' }} />
    </Stack>
  );
}
