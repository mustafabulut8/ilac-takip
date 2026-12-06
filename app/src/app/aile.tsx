import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Banner } from '@/components/banner';
import { Card } from '@/components/card';
import { MissedAlert } from '@/components/family/missed-alert';
import { PersonCard } from '@/components/family/person-card';
import { RecentAlerts } from '@/components/family/recent-alerts';
import { FieldError } from '@/components/form/field-error';
import { Icon } from '@/components/icon';
import { OFFLINE_MESSAGE } from '@/components/needs-internet';
import { PrimaryButton } from '@/components/primary-button';
import { SecondaryButton } from '@/components/secondary-button';
import { SettingsButton } from '@/components/settings-button';
import { Colors, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useFamilyAlerts } from '@/hooks/useFamilyAlerts';
import { useFamilyDashboard, type FamilyPerson } from '@/hooks/useFamilyDashboard';
import { useNow } from '@/hooks/useNow';
import { useOnline } from '@/hooks/useOnline';
import { doseLogIdOf } from '@/models';
import { formatTime, greetingFor } from '@/utils/time';

/** Hiç bağlantı yokken: yakınını bağlamaya çağıran boş durum. */
function EmptyState() {
  return (
    <Card style={styles.empty}>
      <View style={styles.circle}>
        <Icon name="family" size={40} color={Colors.primary} />
      </View>
      <AppText size="subtitle" weight="bold" center>
        Henüz bağlı yakınınız yok
      </AppText>
      <AppText center color={Colors.textSecondary}>
        Yakınınızdan uygulamadaki 6 haneli davet kodunu isteyin.
      </AppText>
      <PrimaryButton
        label="Yakınımı bağla"
        icon="link"
        onPress={() => router.push('/kodla-baglan')}
      />
    </Card>
  );
}

/**
 * Her yakının kaçırılan dozları; panel her açıldığında yeniden hesaplanır. Sunucu görevi
 * aynı doz için uyarı ürettiyse (`reported`) o doz yalnızca "Son uyarılar"da görünür.
 */
function MissedAlerts({
  people,
  now,
  reported,
}: {
  people: FamilyPerson[];
  now: Date;
  reported: Set<string>;
}) {
  return people.flatMap(({ link, summary }) =>
    summary && summary !== 'error'
      ? summary.missed
          .filter((dose) => !reported.has(doseLogIdOf(dose.medication.id, dose.date, dose.time)))
          .map((dose) => (
            <MissedAlert
              key={`${link.id}-${dose.medication.id}-${dose.date}-${dose.time}`}
              dose={dose}
              relation={link.relationLabel}
              now={now}
            />
          ))
      : [],
  );
}

/** Bağlı yakınların kartları; hiç yoksa boş durum. */
function People({ people, online, now }: { people: FamilyPerson[]; online: boolean; now: Date }) {
  if (people.length === 0) return <EmptyState />;
  return (
    <>
      <AppText size="subtitle" weight="bold" accessibilityRole="header">
        {people.length === 1 ? 'Takip ettiğiniz kişi' : 'Takip ettiğiniz kişiler'}
      </AppText>
      {people.map((person) => (
        <PersonCard key={person.link.id} person={person} online={online} now={now} />
      ))}
      <SecondaryButton
        label="Başka bir yakınımı bağla"
        icon="link"
        onPress={() => router.push('/kodla-baglan')}
      />
    </>
  );
}

/**
 * Aile Paneli: kaçırılan doz uyarıları ve her yakın için ayrı kişi kartı.
 *
 * Uygulama kapalıyken de sunucu görevi kaçırılan, çok erken ve 2 saatten fazla geç alınan
 * dozları bulur ("Son uyarılar", ADR-033, ADR-034). Panel açıkken kendi hesabıyla da
 * kaçırılan dozu gösterir; sunucu aynı doz için uyarı ürettiyse kart bir kez görünür.
 */
/**
 * Çevrimdışıyken: durumlar son okunan veriden saate göre hesaplanmaya devam eder; yalnızca
 * verinin ne zaman okunduğu yazılır.
 */
function staleNote(lastUpdated: string | null) {
  if (!lastUpdated) return undefined;
  const at = new Date(lastUpdated);
  return `Son güncelleme: ${formatTime(at.getHours(), at.getMinutes())}. Durumlar saate göre hesaplanıyor.`;
}

export default function FamilyHomeScreen() {
  const insets = useSafeAreaInsets();
  const { profile } = useAuth();
  const now = useNow();
  const online = useOnline();
  const { people, error, lastUpdated } = useFamilyDashboard();
  const { alerts, markSeen } = useFamilyAlerts();
  const reported = new Set(alerts.map((alert) => alert.doseId));

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.two }]}>
      <View style={styles.header}>
        <AppText size="title" weight="bold" accessibilityRole="header" style={styles.title}>
          {greetingFor(now, profile?.name)}
        </AppText>
        <SettingsButton />
      </View>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}>
        <FieldError message={error} />
        {!online && (
          <Banner
            tone="warning"
            icon="warning"
            title={OFFLINE_MESSAGE}
            detail={staleNote(lastUpdated)}
          />
        )}
        {people && (
          <RecentAlerts
            alerts={alerts}
            links={people.map((person) => person.link)}
            onSeen={markSeen}
          />
        )}
        {people && <MissedAlerts people={people} now={now} reported={reported} />}
        {people && <People people={people} online={online} now={now} />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: Spacing.four,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.screen,
  },
  title: {
    flex: 1,
  },
  content: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.screen,
  },
  empty: {
    alignItems: 'center',
    gap: Spacing.three,
  },
  circle: {
    width: 80,
    height: 80,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.selectedSoft,
  },
});
