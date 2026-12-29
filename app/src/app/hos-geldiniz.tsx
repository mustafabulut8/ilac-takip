import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AlternativeAction } from '@/components/alternative-action';
import { AppText } from '@/components/app-text';
import { AccountDeletedNotice } from '@/components/account-deleted-notice';
import { PrimaryButton } from '@/components/primary-button';
import { RolePicker } from '@/components/role-picker';
import { SIDE_BY_SIDE_MAX_FONT_SCALE } from '@/constants/layout';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useFontScale } from '@/hooks/useFontScale';
import type { UserRole } from '@/models';

/** Bu yükseklikten kısa ekranlar (iPhone SE: 667pt) sıkı düzenle gösterilir. */
const SHORT_SCREEN_HEIGHT = 700;

/** Hoş geldiniz ve rol seçimi (Stitch 09). Oturum yokken açılan ilk ekran. */
export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const [role, setRole] = useState<UserRole>('sade');
  // Normal yazıda logo başlığın yanında durur ki ekran kaydırmadan sığsın; büyük yazıda
  // başlık dar sütunda bölünmesin diye alt alta geçer.
  const stacked = useFontScale() > SIDE_BY_SIDE_MAX_FONT_SCALE;
  // Kısa ekranda (iPhone SE) tanıtım cümlesi gizlenir ki "Giriş yap" kaydırmadan görünsün.
  const short = useWindowDimensions().height < SHORT_SCREEN_HEIGHT;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + Spacing.two, paddingBottom: insets.bottom + Spacing.three },
      ]}>
      <AccountDeletedNotice />
      <View testID="welcome-brand" style={[styles.brand, !stacked && styles.brandRow]}>
        <Image
          testID="welcome-logo"
          source={require('@/assets/images/icon.png')}
          style={styles.logo}
          accessibilityIgnoresInvertColors
          accessible={false}
        />
        <View style={[styles.brandTexts, stacked && styles.brandTextsStacked]}>
          <AppText size="heading" weight="bold" accessibilityRole="header">
            İlaç Takip
          </AppText>
          {!short && (
            <AppText center={stacked} color={Colors.textSecondary}>
              İlaçlarınızı zamanında almanıza yardımcı olur.
            </AppText>
          )}
        </View>
      </View>

      <RolePicker value={role} onChange={setRole} />

      <View style={styles.actions}>
        <PrimaryButton
          label="Devam"
          icon="arrowRight"
          onPress={() => router.push({ pathname: '/kayit', params: { rol: role } })}
        />
        <AlternativeAction
          compact
          prompt="Zaten hesabım var"
          label="Giriş yap"
          onPress={() => router.push('/giris')}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  // Boş yer varsa içerik dikeyde ortalanır; sığmazsa kendi boyunda kalır ve kayar.
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    gap: Spacing.two + Spacing.one,
    paddingHorizontal: Spacing.screen,
  },
  brand: {
    alignItems: 'center',
    gap: Spacing.two,
  },
  brandRow: {
    flexDirection: 'row',
    gap: Spacing.three,
  },
  brandTexts: {
    flex: 1,
    gap: Spacing.one,
  },
  brandTextsStacked: {
    flex: 0,
    alignItems: 'center',
  },
  logo: {
    width: 56,
    height: 56,
    borderRadius: Radius.button,
  },
  actions: {
    gap: Spacing.two,
  },
});
