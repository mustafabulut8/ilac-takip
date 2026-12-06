import { router } from 'expo-router';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';

import { AppText } from '../app-text';
import { SecondaryButton } from '../secondary-button';

/** Silinmiş veya erişimi kalmamış tahlil açıldığında. */
export function LabNotFound() {
  return (
    <SafeAreaView style={styles.container}>
      <AppText size="title" weight="bold" center>
        Tahlil bulunamadı.
      </AppText>
      <AppText center color={Colors.textSecondary}>
        Silinmiş olabilir.
      </AppText>
      <SecondaryButton label="Geri dön" icon="back" onPress={() => router.back()} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: Spacing.four,
    padding: Spacing.screen,
    backgroundColor: Colors.background,
  },
});
