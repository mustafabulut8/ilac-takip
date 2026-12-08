import { StyleSheet } from 'react-native';

import { Spacing } from '@/constants/theme';
import type { DateFieldState } from '@/hooks/useDateText';

import { SecondaryButton } from '../secondary-button';
import { TextField } from './text-field';

type DateFieldProps = DateFieldState & {
  /** "Tahlil tarihi", "Başlangıç tarihi"… "Bugün" düğmesinin sesli etiketi buradan kurulur. */
  label: `${string} tarihi`;
  /** Sade mod: büyük yazı. */
  large?: boolean;
};

/**
 * Uygulamadaki tek tarih alanı: rakamla yazılır, noktalar kendiliğinden eklenir (07.12.2026);
 * yanındaki "Bugün" düğmesi bugünü yazar. Takvim ve gün/ay düğmesi yoktur; başka tarih
 * bileşeni ESLint kuralıyla yasaktır (eslint.config.js).
 */
export function DateField({ label, text, onChange, onToday, error, large }: DateFieldProps) {
  return (
    <TextField
      label={label}
      hint="Gün.Ay.Yıl"
      placeholder="07.12.2026"
      value={text}
      onChangeText={onChange}
      error={error}
      large={large}
      inputProps={{ keyboardType: 'number-pad', maxLength: 10, autoCorrect: false }}
      trailing={
        <SecondaryButton
          label="Bugün"
          accessibilityLabel={`${label}ni bugün yap`}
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
