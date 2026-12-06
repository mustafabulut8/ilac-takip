import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { CareLink, FamilyAlertKind, FamilyAlertNotice } from '@/models';
import { alertSentence, alertTitle } from '@/utils/family-alert-text';
import { formatTime } from '@/utils/time';

import { AppText } from '../app-text';
import { Banner } from '../banner';
import { SecondaryButton } from '../secondary-button';

/** Panelde saatler telefonun saatiyle yazılır (e-postada hastanın saat dilimiyle). */
const localClock = (instant: Date) => formatTime(instant.getHours(), instant.getMinutes());

/** Kaçırılan kırmızı, atlanan gri (bilgi), çok erken ve geç sarı. */
const LOOKS: Record<
  FamilyAlertKind,
  { tone: 'danger' | 'warning' | 'neutral'; icon: 'warning' | 'info' }
> = {
  missed: { tone: 'danger', icon: 'warning' },
  very_early: { tone: 'warning', icon: 'warning' },
  late_over_2h: { tone: 'warning', icon: 'warning' },
  skipped: { tone: 'neutral', icon: 'info' },
};

type RecentAlertsProps = {
  alerts: FamilyAlertNotice[];
  links: CareLink[];
  onSeen: (deliveryId: string) => void;
};

/** "Son uyarılar": sunucu görevinin bulduğu olaylar; "Gördüm" ile kapanır (ADR-034). */
export function RecentAlerts({ alerts, links, onSeen }: RecentAlertsProps) {
  if (alerts.length === 0) return null;
  const nameOf = (patientId: string) =>
    links.find((link) => link.personId === patientId)?.name ?? 'Yakınınız';
  return (
    <View style={styles.list}>
      <AppText size="subtitle" weight="bold" accessibilityRole="header">
        Son uyarılar
      </AppText>
      {alerts.map((alert) => (
        <Banner
          key={alert.deliveryId}
          tone={LOOKS[alert.kind].tone}
          icon={LOOKS[alert.kind].icon}
          title={alertTitle(alert.kind)}
          detail={alertSentence(alert, nameOf(alert.patientId), localClock)}>
          <SecondaryButton label="Gördüm" icon="check" onPress={() => onSeen(alert.deliveryId)} />
        </Banner>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: Spacing.three,
  },
});
