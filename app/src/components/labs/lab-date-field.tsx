import { StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';

import { TextField } from '../form/text-field';
import { SecondaryButton } from '../secondary-button';

type LabDateFieldProps = {
  value: string;
  onChange: (text: string) => void;
  onToday: () => void;
  error?: string;
  /** Sade mod: büyük yazı. */
  large?: boolean;
};

/**
 * Tahlil tarihi: tek alan, rakamla yazılır, noktalar kendiliğinden eklenir (07.12.2026).
 * Varsayılan bugün; yanındaki "Bugün" düğmesi geri getirir. Takvim ve gün/ay düğmesi yoktur.
 */
export function LabDateField({ value, onChange, onToday, error, large }: LabDateFieldProps) {
  return (
    <TextField
      label="Tahlil tarihi"
      hint="Gün.Ay.Yıl"
      placeholder="07.12.2026"
      value={value}
      onChangeText={onChange}
      error={error}
      large={large}
      inputProps={{ keyboardType: 'number-pad', maxLength: 10, autoCorrect: false }}
      trailing={
        <SecondaryButton
          label="Bugün"
          accessibilityLabel="Tarihi bugün yap"
          compact
          style={styles.today}
          onPress={onToday}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  today: { marginHorizontal: Spacing.one },
});
