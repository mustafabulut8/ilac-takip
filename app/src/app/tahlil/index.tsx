import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LabLibraryView } from '@/components/labs/lab-library-view';
import { OWN_LAB_ROUTES } from '@/components/labs/lab-routes';
import { ScreenHeader } from '@/components/screen-header';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';

/** Sade mod: ana ekranın altındaki "Tahlillerim" düğmesiyle açılır (ADR-041). */
export default function LabsScreen() {
  const { profile } = useAuth();
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.container}>
      <ScreenHeader title="Tahlillerim" onBack={() => router.back()} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}>
        <LabLibraryView
          simple={profile?.role === 'sade'}
          onAdd={() => router.push(OWN_LAB_ROUTES.add)}
          onOpen={(lab) => router.push(OWN_LAB_ROUTES.detail(lab.id))}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.screen, paddingTop: Spacing.two },
});
