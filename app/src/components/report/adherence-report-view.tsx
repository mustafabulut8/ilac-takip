import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';
import { type ReportChoice, useAdherenceReport } from '@/hooks/useAdherenceReport';
import { useCareSubject } from '@/hooks/useCareSubject';
import { formatDayMonthYear, parseDate } from '@/utils/date';

import { AppText } from '../app-text';
import { OptionCard } from '../option-card';
import { PrimaryButton } from '../primary-button';
import { ScreenHeader } from '../screen-header';
import { DateStepper } from './date-stepper';

const CHOICES: { value: ReportChoice; label: string }[] = [
  { value: 'week', label: 'Son 7 gün' },
  { value: 'month', label: 'Son 30 gün' },
  { value: 'quarter', label: 'Son 3 ay' },
  { value: 'custom', label: 'Özel' },
];

const dayText = (date: string) => {
  const day = parseDate(date);
  return day ? formatDayMonthYear(day) : date;
};

/**
 * Doktor için uyum raporu (ADR-035): dönem seçilir, PDF hazırlanıp paylaşma penceresi
 * açılır. Kişinin kendisi (Ayarlar) ve aile üyesi (yakının sayfası) aynı ekranı kullanır.
 */
export function AdherenceReportView() {
  const insets = useSafeAreaInsets();
  const subject = useCareSubject();
  const report = useAdherenceReport();
  const range = `${dayText(report.period.from)} – ${dayText(report.period.to)}`;

  return (
    <View style={styles.container}>
      <ScreenHeader
        title={subject ? `${subject.name} için rapor` : 'Doktor için rapor'}
        onBack={() => router.back()}
      />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}>
        <AppText color={Colors.textSecondary}>
          Seçtiğiniz dönemde alınan, kaçırılan ve atlanan dozlar PDF olarak hazırlanır. Doktora
          gönderebilir veya yazdırabilirsiniz.
        </AppText>
        <View accessibilityRole="radiogroup" style={styles.options}>
          {CHOICES.map((choice) => (
            <OptionCard
              key={choice.value}
              label={choice.label}
              detail={report.choice === choice.value ? range : undefined}
              selected={report.choice === choice.value}
              onPress={() => report.choose(choice.value)}
            />
          ))}
        </View>
        {report.choice === 'custom' && (
          <>
            <DateStepper
              title="Başlangıç"
              accusative="Başlangıcı"
              date={report.period.from}
              onShift={(unit, amount) => report.shift('from', unit, amount)}
            />
            <DateStepper
              title="Bitiş"
              accusative="Bitişi"
              date={report.period.to}
              onShift={(unit, amount) => report.shift('to', unit, amount)}
            />
          </>
        )}
        {(report.periodError ?? report.error) && (
          <AppText color={Colors.danger} accessibilityLiveRegion="polite">
            {report.periodError ?? report.error}
          </AppText>
        )}
        <PrimaryButton
          label={report.busy ? 'Rapor hazırlanıyor' : 'PDF oluştur ve paylaş'}
          icon="share"
          disabled={report.busy || !!report.periodError}
          onPress={report.create}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { gap: Spacing.three, padding: Spacing.screen },
  options: { gap: Spacing.two },
});
