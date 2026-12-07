import { router, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { LabLibraryView } from '@/components/labs/lab-library-view';
import { familyLabRoutes } from '@/components/labs/lab-routes';
import { OFFLINE_MESSAGE } from '@/components/needs-internet';
import { ScreenHeader } from '@/components/screen-header';
import { Colors, Spacing } from '@/constants/theme';
import { useCareSubject } from '@/hooks/useCareSubject';
import { useOnline } from '@/hooks/useOnline';

/** Aile: yakının tahlilleri; ekleme internet ister (ADR-041). */
export default function FamilyLabsScreen() {
  const { kisiId } = useLocalSearchParams<{ kisiId: string }>();
  const subject = useCareSubject();
  const online = useOnline();
  const insets = useSafeAreaInsets();
  const routes = familyLabRoutes(kisiId);
  return (
    <View style={styles.container}>
      <ScreenHeader title={`${subject?.name ?? ''} tahlilleri`} onBack={() => router.back()} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}>
        <LabLibraryView
          onAdd={online ? () => router.push(routes.add) : null}
          addHint={online ? null : OFFLINE_MESSAGE}
          onOpen={(lab) => router.push(routes.detail(lab.id))}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { paddingHorizontal: Spacing.screen, paddingTop: Spacing.two },
});
