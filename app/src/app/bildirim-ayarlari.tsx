import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { OptionCard } from '@/components/option-card';
import { ScreenHeader } from '@/components/screen-header';
import { SecondaryButton } from '@/components/secondary-button';
import { ReminderSettingsCards } from '@/components/settings/reminder-settings-cards';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useEmailAlerts } from '@/hooks/useEmailAlerts';
import { useNotificationPermission } from '@/hooks/useNotificationPermission';

/**
 * Ayarlar > Bildirimler: izin durumu; hastada uyarı türü, açıkken okuma ve ikinci
 * hatırlatma (ADR-045), ailede "E-posta ile haber ver" (ADR-034).
 */
export default function NotificationSettingsScreen() {
  const insets = useSafeAreaInsets();
  const permission = useNotificationPermission();
  const { profile, session } = useAuth();

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Bildirimler"
        onBack={() => (router.canGoBack() ? router.back() : router.replace('/ayarlar'))}
      />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}>
        <Card style={styles.section}>
          <AppText size="subtitle" weight="bold" accessibilityRole="header">
            Bildirim izni
          </AppText>
          <AppText color={Colors.textSecondary}>
            {permission.missing
              ? 'Bildirimler kapalı. Hatırlatmaların gelmesi için izin verin.'
              : 'Bildirimler açık.'}
          </AppText>
          {permission.missing && (
            <SecondaryButton
              label="Bildirimlere izin ver"
              icon="bell"
              onPress={permission.request}
            />
          )}
        </Card>

        {profile?.role === 'aile' ? (
          <EmailAlertsCard email={session?.user.email} />
        ) : (
          <ReminderSettingsCards />
        )}
      </ScrollView>
    </View>
  );
}

/** Aile: uyarıların e-postayla da gelmesi; Switch yerine büyük Açık / Kapalı kartları. */
function EmailAlertsCard({ email }: { email?: string }) {
  const { enabled, setEnabled, error } = useEmailAlerts();
  return (
    <Card style={styles.section}>
      <AppText size="subtitle" weight="bold" accessibilityRole="header">
        E-posta ile haber ver
      </AppText>
      <AppText color={Colors.textSecondary}>
        {`E-postalar ${email ?? 'hesabınızın'} adresine gider: kaçırılan, çok erken ve 2 saatten fazla geç alınan dozlar.`}
      </AppText>
      <View accessibilityRole="radiogroup" style={styles.options}>
        <OptionCard
          label="Açık"
          detail="Panelde ve e-postayla"
          selected={enabled === true}
          onPress={() => setEnabled(true)}
        />
        <OptionCard
          label="Kapalı"
          detail="Yalnızca Aile Paneli'nde"
          selected={enabled === false}
          onPress={() => setEnabled(false)}
        />
      </View>
      {error && (
        <AppText color={Colors.danger} accessibilityLiveRegion="polite">
          {error}
        </AppText>
      )}
    </Card>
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
  section: {
    gap: Spacing.three,
  },
  options: {
    gap: Spacing.three,
  },
});
