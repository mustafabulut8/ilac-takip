import { StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { LAB_KIND_LABELS, LAB_KINDS, type LabKind } from '@/models';

import { AppText } from '../app-text';
import { Chip, ChipGroup } from '../chip-group';
import { TextField } from '../form/text-field';

type LabFiltersProps = {
  years: number[];
  year: number | null;
  onYear: (year: number | null) => void;
  kind: LabKind | null;
  onKind: (kind: LabKind | null) => void;
  query: string;
  onQuery: (query: string) => void;
};

/** Arama (başlık, tür, not), yıl ve tür çipleri. "Tümü" filtreyi kaldırır. */
export function LabFilters({ years, year, onYear, kind, onKind, query, onQuery }: LabFiltersProps) {
  return (
    <View style={styles.filters}>
      <TextField
        label="Ara"
        placeholder="Başlık, tür veya not"
        value={query}
        onChangeText={onQuery}
        inputProps={{ maxLength: 80, returnKeyType: 'search', autoCorrect: false }}
      />
      <View style={styles.group}>
        <AppText weight="bold" color={Colors.textSecondary}>
          Yıl
        </AppText>
        <ChipGroup>
          <Chip
            label="Tümü"
            accessibilityLabel="Bütün yıllar"
            selected={year === null}
            onPress={() => onYear(null)}
          />
          {years.map((item) => (
            <Chip
              key={item}
              label={String(item)}
              accessibilityLabel={`Yıl ${item}`}
              selected={year === item}
              onPress={() => onYear(item)}
            />
          ))}
        </ChipGroup>
      </View>
      <View style={styles.group}>
        <AppText weight="bold" color={Colors.textSecondary}>
          Tür
        </AppText>
        <ChipGroup>
          <Chip
            label="Tümü"
            accessibilityLabel="Bütün türler"
            selected={kind === null}
            onPress={() => onKind(null)}
          />
          {LAB_KINDS.map((item) => (
            <Chip
              key={item}
              label={LAB_KIND_LABELS[item]}
              accessibilityLabel={`Tür ${LAB_KIND_LABELS[item]}`}
              selected={kind === item}
              onPress={() => onKind(item)}
            />
          ))}
        </ChipGroup>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  filters: { gap: Spacing.three },
  group: { gap: Spacing.two },
});
