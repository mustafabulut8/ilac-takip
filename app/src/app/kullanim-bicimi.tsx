import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { FieldError } from '@/components/form/field-error';
import { PrimaryButton } from '@/components/primary-button';
import { RolePicker } from '@/components/role-picker';
import { ScreenHeader } from '@/components/screen-header';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useFormSubmit } from '@/hooks/useFormSubmit';
import type { UserRole } from '@/models';

/**
 * Ayarlar > Kullanım biçimi: rolü değiştirir. Kaydedilince Ayarlar'a dönülür ve kısa bir onay
 * görünür; ana ekran yeni role göre değişir (örneğin Standart'tan Sade'ye geçince Sade ana ekran).
 */
export default function UsageModeScreen() {
  const insets = useSafeAreaInsets();
  const { profile, updateRole } = useAuth();
  const { busy, error, submit } = useFormSubmit();
  const [role, setRole] = useState<UserRole>(profile?.role ?? 'standart');

  const save = async () => {
    if (role === profile?.role) {
      router.back();
      return;
    }
    const saved = await submit(() => updateRole(role));
    // Ayarlar'a dönülür; orada kısa bir onay bandı görünür.
    if (saved) router.navigate({ pathname: '/ayarlar', params: { kaydedildi: 'kullanim-bicimi' } });
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Kullanım biçimi" onBack={() => router.back()} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}>
        <AppText color={Colors.textSecondary}>
          İlaçlarınız bu telefonda kalır; yalnızca ana ekranın görünümü değişir.
        </AppText>
        <RolePicker value={role} onChange={setRole} />
        <FieldError message={error} />
        <PrimaryButton label={busy ? 'Kaydediliyor…' : 'Kaydet'} onPress={save} disabled={busy} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    gap: Spacing.screen,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.two,
  },
});
