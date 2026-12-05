import { StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { formatDayMonthYear, parseDate } from '@/utils/date';

import { AppText } from '../app-text';
import { Card } from '../card';
import { SecondaryButton } from '../secondary-button';

type DateStepperProps = {
  /** "Başlangıç" veya "Bitiş". */
  title: string;
  /** Ekran okuyucu için belirtme hâli: "Başlangıcı", "Bitişi". */
  accusative: string;
  date: string;
  onShift: (unit: 'day' | 'month', amount: number) => void;
};

const STEPS = [
  { unit: 'month', amount: -1, label: '− 1 ay', spoken: '1 ay geri al' },
  { unit: 'day', amount: -1, label: '− 1 gün', spoken: '1 gün geri al' },
  { unit: 'day', amount: 1, label: '+ 1 gün', spoken: '1 gün ileri al' },
  { unit: 'month', amount: 1, label: '+ 1 ay', spoken: '1 ay ileri al' },
] as const;

/**
 * Büyük düğmeli tarih adımlayıcısı (ADR-035): küçük takvim hücreleri yerine gün ve ay
 * ileri geri düğmeleri; her biri en az 48pt.
 */
export function DateStepper({ title, accusative, date, onShift }: DateStepperProps) {
  const day = parseDate(date);
  return (
    <Card style={styles.card}>
      <AppText weight="bold" color={Colors.textSecondary}>
        {title}
      </AppText>
      <AppText size="subtitle" weight="bold" accessibilityLiveRegion="polite">
        {day ? formatDayMonthYear(day) : date}
      </AppText>
      <View style={styles.grid}>
        {STEPS.map((step) => (
          <SecondaryButton
            key={step.label}
            compact
            label={step.label}
            accessibilityLabel={`${accusative} ${step.spoken}`}
            onPress={() => onShift(step.unit, step.amount)}
            style={styles.step}
          />
        ))}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: Spacing.two },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  step: { flexGrow: 1, flexBasis: '45%' },
});
