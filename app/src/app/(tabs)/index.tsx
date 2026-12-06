import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Card } from '@/components/card';
import { DoseCard } from '@/components/dose-card';
import { HomeAlerts } from '@/components/home-alerts';
import { Icon } from '@/components/icon';
import { LowStockBanner } from '@/components/low-stock-banner';
import { ProgressCard } from '@/components/progress-card';
import { SectionHeader } from '@/components/section-header';
import { TabScreen } from '@/components/tab-screen';
import { Colors, MinTouchSize, Radius, Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useMedications } from '@/hooks/useMedications';
import { useReadAloud } from '@/hooks/useReadAloud';
import { useTodayDoses } from '@/hooks/useTodayDoses';
import type { Dose } from '@/models';
import { formatLongDate } from '@/utils/date';
import { DAY_PERIOD_LABELS, DAY_PERIOD_RANGES, greetingFor, type DayPeriod } from '@/utils/time';

function openDose({ medication, time, date }: Dose) {
  router.push({ pathname: '/aldim/[id]', params: { id: medication.id, time, date } });
}

type DoseGroupProps = { period: DayPeriod; doses: Dose[]; now: Date; nextDose?: Dose };

/** Gün bölümü (sabah, öğle, akşam) ve dozları; her satırda "Dinle". */
function DoseGroup({ period, doses, now, nextDose }: DoseGroupProps) {
  const listen = useReadAloud();
  return (
    <View style={styles.section}>
      <SectionHeader
        title={DAY_PERIOD_LABELS[period]}
        detail={DAY_PERIOD_RANGES[period]}
        icon={period}
      />
      {doses.map((dose) => (
        <DoseCard
          key={`${dose.medication.id}_${dose.date}_${dose.time}`}
          dose={dose}
          now={now}
          isNext={dose === nextDose}
          onPress={() => openDose(dose)}
          onListen={() => listen(dose.medication, dose.time)}
        />
      ))}
    </View>
  );
}

export default function TodayScreen() {
  const { medications } = useMedications();
  const { now, doses, groups, progress, nextDose } = useTodayDoses();
  const { profile } = useAuth();

  return (
    <TabScreen title="Bugün">
      <HomeAlerts />

      <View style={styles.greeting}>
        <AppText size="title" weight="bold">
          {greetingFor(now, profile?.name)}
        </AppText>
        <View style={styles.dateRow}>
          <View style={styles.date}>
            <Icon name="calendar" size={22} color={Colors.primary} />
            <AppText color={Colors.textSecondary}>{formatLongDate(now)}</AppText>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="İlaç ekle"
            onPress={() => router.push('/ilac-ekle')}
            style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
            <Icon name="plus" size={20} color={Colors.textOnColor} />
            <AppText weight="bold" color={Colors.textOnColor}>
              İlaç ekle
            </AppText>
          </Pressable>
        </View>
      </View>

      {progress.total > 0 && <ProgressCard progress={progress} />}
      <LowStockBanner medications={medications} />

      {groups.map(({ period, doses: groupDoses }) => (
        <DoseGroup key={period} period={period} doses={groupDoses} now={now} nextDose={nextDose} />
      ))}

      {doses.length === 0 && (
        <Card>
          <AppText center>
            {medications.length === 0
              ? 'Henüz ilaç eklemediniz. Başlamak için “İlaç ekle” düğmesine basın.'
              : 'Bugün için planlanmış doz yok.'}
          </AppText>
        </Card>
      )}
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  greeting: {
    gap: Spacing.two,
  },
  dateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  date: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  add: {
    minHeight: MinTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: Spacing.three,
    borderRadius: Radius.pill,
    backgroundColor: Colors.primary,
  },
  pressed: {
    opacity: 0.7,
  },
  section: {
    gap: Spacing.three,
  },
});
