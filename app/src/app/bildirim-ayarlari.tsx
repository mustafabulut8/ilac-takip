import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { OptionCard } from '@/components/option-card';
import { ScreenHeader } from '@/components/screen-header';
import { SecondaryButton } from '@/components/secondary-button';
import { Colors, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useEmailAlerts } from '@/hooks/useEmailAlerts';
import { useNotificationPermission } from '@/hooks/useNotificationPermission';
import { useReminderSettings } from '@/hooks/useReminderSettings';
import type { NotificationSound } from '@/models';

/**
 * Ayarlar > Bildirimler: izin durumu; hastada "Bildirim sesi" (ADR-039) ve "İkinci
 * hatırlatma" (ADR-031), ailede "E-posta ile haber ver" (ADR-034).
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
          <ReminderCards />
        )}
      </ScrollView>
    </View>
  );
}

/**
 * Hastanın iki kartı tek ayar durumunu paylaşır; her kart kancayı ayrı çağırsaydı birinin
 * eski kopyası öbürünün değişikliğini geri yazardı.
 */
function ReminderCards() {
  const { settings, setSound, setSecondReminder, error } = useReminderSettings();
  return (
    <>
      <SoundCard sound={settings?.sound} onChange={setSound} />
      <SecondReminderCard
        secondReminder={settings?.secondReminder}
        onChange={setSecondReminder}
        error={error}
      />
    </>
  );
}

/** "Bildirim sesi": Sade ve Standart aynı ayarı kullanır (ADR-039). */
function SoundCard({
  sound,
  onChange,
}: {
  sound?: NotificationSound;
  onChange: (sound: NotificationSound) => void;
}) {
  return (
    <Card style={styles.section}>
      <AppText size="subtitle" weight="bold" accessibilityRole="header">
        Bildirim sesi
      </AppText>
      <AppText color={Colors.textSecondary}>
        İlaç saatinde çalan ses. Uygulama açıksa ilacın adı, dozu ve aç/tok bilgisi de okunur.
        Telefon sessizdeyse ses çalmaz.
      </AppText>
      <View accessibilityRole="radiogroup" style={styles.options}>
        <OptionCard
          label="Türkçe"
          detail="“İlaç vakti” der"
          selected={sound === 'tr'}
          onPress={() => onChange('tr')}
        />
        <OptionCard
          label="English"
          detail="“Medicine time” der"
          selected={sound === 'en'}
          onPress={() => onChange('en')}
        />
        <OptionCard
          label="Standart ses"
          detail="Telefonun bildirim sesi"
          selected={sound === 'default'}
          onPress={() => onChange('default')}
        />
      </View>
    </Card>
  );
}

/** "İkinci hatırlatma": Switch yerine büyük Açık / Kapalı kartları (tur3-plan J). */
function SecondReminderCard({
  secondReminder,
  onChange,
  error,
}: {
  secondReminder?: boolean;
  onChange: (secondReminder: boolean) => void;
  error: string | null;
}) {
  return (
    <Card style={styles.section}>
      <AppText size="subtitle" weight="bold" accessibilityRole="header">
        İkinci hatırlatma
      </AppText>
      <AppText color={Colors.textSecondary}>
        İlacınızı 30 dakika içinde onaylamazsanız bir kez daha hatırlatırız.
      </AppText>
      <View accessibilityRole="radiogroup" style={styles.options}>
        <OptionCard
          label="Açık"
          detail="30 dakika sonra bir kez daha"
          selected={secondReminder === true}
          onPress={() => onChange(true)}
        />
        <OptionCard
          label="Kapalı"
          detail="Yalnızca ilacın saatinde"
          selected={secondReminder === false}
          onPress={() => onChange(false)}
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
