import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Banner } from './banner';
import { Icon } from './icon';
import { PrimaryButton } from './primary-button';

/** Aile tarafında ekleme ve düzenleme çevrimdışı yapılamaz (çakışma riski). */
export const OFFLINE_MESSAGE = 'İnternet bağlantısı gerekiyor';

/**
 * Ekranın en üstünde duran uyarı: neden değiştirilemediğini söyler. Bağlantı gelince
 * ekran yeniden çizilir ve uyarı kalkar.
 */
export function OfflineNotice({ title = OFFLINE_MESSAGE }: { title?: string }) {
  return (
    <View testID="cevrimdisi-uyarisi">
      <Banner tone="warning" icon="warning" title={title} />
    </View>
  );
}

export function NeedsInternet() {
  return (
    <SafeAreaView style={styles.container}>
      <Icon name="warning" size={56} color={Colors.pending} />
      <AppText size="title" weight="bold" center>
        {OFFLINE_MESSAGE}
      </AppText>
      <AppText center color={Colors.textSecondary}>
        Yakınınızın ilaçlarını değiştirmek için internete bağlanın.
      </AppText>
      <PrimaryButton label="Geri dön" onPress={() => router.back()} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'stretch',
    gap: Spacing.four,
    padding: Spacing.screen,
    backgroundColor: Colors.background,
  },
});
