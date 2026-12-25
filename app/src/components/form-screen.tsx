import { type Href, router } from 'expo-router';
import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HEADER_TITLE_MAX_FONT_SCALE } from '@/constants/layout';
import { Colors, Spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { IconButton } from './icon-button';

type FormScreenProps = {
  title: string;
  subtitle?: string;
  /** Geri düğmesi gösterilsin mi? (İlk açılan ekranlarda kapalı.) */
  canGoBack?: boolean;
  /** Geçmiş yoksa (bildirimden ya da bağlantıdan açıldıysa) geri düğmesinin gideceği ekran. */
  fallback?: Href;
  children: ReactNode;
};

/** Giriş, kayıt ve benzeri form ekranlarının iskeleti; klavye açılınca içerik kayar. */
export function FormScreen({
  title,
  subtitle,
  canGoBack = true,
  fallback = '/',
  children,
}: FormScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.two, paddingBottom: insets.bottom + Spacing.five },
        ]}>
        <View style={styles.header}>
          {/* ScreenHeader ile aynı düzen: geri düğmesi başlıkla aynı satırda. */}
          <View style={styles.titleRow}>
            {canGoBack && (
              <IconButton
                icon="back"
                accessibilityLabel="Geri"
                color={Colors.primary}
                background={Colors.card}
                // canGoBack() çizim sırasında eski değer verebilir; basınca sorulur.
                onPress={() => (router.canGoBack() ? router.back() : router.replace(fallback))}
              />
            )}
            <AppText
              size="title"
              weight="bold"
              accessibilityRole="header"
              maxFontSizeMultiplier={HEADER_TITLE_MAX_FONT_SCALE}
              style={styles.title}>
              {title}
            </AppText>
          </View>
          {subtitle && <AppText color={Colors.textSecondary}>{subtitle}</AppText>}
        </View>
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  title: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    gap: Spacing.four,
    paddingHorizontal: Spacing.screen,
  },
  header: {
    gap: Spacing.two,
  },
});
