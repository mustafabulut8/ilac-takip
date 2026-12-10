import { StyleSheet, View } from 'react-native';

import { LAB_GRID_MAX_FONT_SCALE } from '@/constants/layout';
import { Colors, Spacing } from '@/constants/theme';
import { useFontScale } from '@/hooks/useFontScale';
import type { LabResult } from '@/models';
import type { LabYearGroup } from '@/utils/lab-library';

import { AppText } from '../app-text';
import { LabCard } from './lab-card';

function pairs<T>(items: T[]): T[][] {
  const rows: T[][] = [];
  for (let index = 0; index < items.length; index += 2) rows.push(items.slice(index, index + 2));
  return rows;
}

/**
 * Finder tarzı ızgara: yıl başlığı, ay başlığı, iki sütunlu kartlar (ADR-041). Sade modda ve
 * yazı büyükse kartlar tek sütundur; dar sütunda başlık ve "Gönderilmedi" ortadan bölünmesin.
 */
export function LabGrid({
  groups,
  onOpen,
  simple,
}: {
  groups: LabYearGroup[];
  onOpen: (lab: LabResult) => void;
  simple?: boolean;
}) {
  const fontScale = useFontScale();
  const single = simple || fontScale > LAB_GRID_MAX_FONT_SCALE;
  return (
    <View style={styles.list}>
      {groups.map((year) => (
        <View key={year.year} style={styles.year}>
          <AppText size="heading" weight="bold" accessibilityRole="header">
            {String(year.year)}
          </AppText>
          {year.months.map((month) => (
            <View key={month.month} style={styles.month}>
              <AppText
                size="subtitle"
                weight="semibold"
                color={Colors.textSecondary}
                accessibilityRole="header">
                {`${month.label} ${year.year}`}
              </AppText>
              {pairs(month.labs).map((row) => (
                <View
                  key={row.map((lab) => lab.id).join('-')}
                  testID="tahlil-satiri"
                  style={[styles.row, single && styles.single]}>
                  {row.map((lab) => (
                    <LabCard
                      key={lab.id}
                      lab={lab}
                      simple={simple}
                      fullWidth={single}
                      onPress={() => onOpen(lab)}
                    />
                  ))}
                  {row.length === 1 && !single && <View style={styles.spacer} />}
                </View>
              ))}
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: Spacing.five },
  year: { gap: Spacing.four },
  month: { gap: Spacing.three },
  row: { flexDirection: 'row', gap: Spacing.three },
  single: { flexDirection: 'column' },
  spacer: { flex: 1 },
});
