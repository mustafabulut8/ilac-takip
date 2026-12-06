import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { PasswordField } from '@/components/form/password-field';
import { Icon } from '@/components/icon';
import { ScreenHeader } from '@/components/screen-header';
import { SecondaryButton } from '@/components/secondary-button';
import { Colors, Spacing } from '@/constants/theme';
import { useAccountDeletion } from '@/hooks/useAccountDeletion';

/** Silinecekler, sade dille. */
const DELETED = [
  'Hesabınız',
  'İlaçlarınız ve doz geçmişiniz',
  'İlaç fotoğrafları',
  'Aile bağlantıları ve uyarılar',
];

/**
 * Hesabımı sil (ADR-037): ne silineceği, şifreyle yeniden doğrulama ve kalıcı silme.
 * Ana eylem kırmızıdır; "Vazgeç" aynı boydadır.
 */
export default function DeleteAccountScreen() {
  const insets = useSafeAreaInsets();
  const deletion = useAccountDeletion();

  return (
    <View style={styles.container}>
      <ScreenHeader title="Hesabımı sil" onBack={() => router.back()} />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}>
        <Card style={styles.card}>
          <AppText weight="bold">Şunlar kalıcı olarak silinir:</AppText>
          {DELETED.map((item) => (
            <View key={item} style={styles.row}>
              <Icon name="trash" color={Colors.danger} />
              <AppText>{item}</AppText>
            </View>
          ))}
          <AppText weight="bold" color={Colors.danger}>
            Bu işlem geri alınamaz.
          </AppText>
        </Card>
        <AppText>Onaylamak için şifrenizi yazın.</AppText>
        <PasswordField
          value={deletion.password}
          onChangeText={deletion.setPassword}
          placeholder="Şifreniz"
          error={deletion.passwordError}
        />
        {!deletion.online && (
          <AppText color={Colors.danger} accessibilityLiveRegion="polite">
            İnternet bağlantısı gerekiyor
          </AppText>
        )}
        {deletion.error && (
          <AppText color={Colors.danger} accessibilityLiveRegion="polite">
            {deletion.error}
          </AppText>
        )}
        <SecondaryButton
          variant="danger"
          icon="trash"
          label={deletion.busy ? 'Hesap siliniyor' : 'Hesabımı kalıcı olarak sil'}
          disabled={deletion.busy || !deletion.online}
          onPress={deletion.submit}
        />
        <SecondaryButton label="Vazgeç" onPress={() => router.back()} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { gap: Spacing.three, padding: Spacing.screen },
  card: { gap: Spacing.two },
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
});
