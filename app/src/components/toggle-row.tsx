import { Pressable, StyleSheet, Switch, View } from 'react-native';

import { Colors, MinButtonHeight, Radius, Spacing } from '@/constants/theme';

import { AppText } from './app-text';

type ToggleRowProps = {
  label: string;
  /** Tek kısa cümle. */
  description: string;
  value: boolean;
  onChange: (value: boolean) => void;
};

/**
 * Açma/kapama satırı: bütün satır dokunulabilir (en az 56pt), anahtar yalnızca gösterir.
 * Ekran okuyucu "anahtar, açık/kapalı" der.
 */
export function ToggleRow({ label, description, value, onChange }: ToggleRowProps) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityLabel={`${label}, ${description}`}
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.texts}>
        <AppText weight="bold">{label}</AppText>
        <AppText color={Colors.textSecondary}>{description}</AppText>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel={label}
        trackColor={{ true: Colors.primary, false: Colors.neutralStrong }}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: MinButtonHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: Radius.button,
    borderWidth: 2,
    borderColor: Colors.border,
    backgroundColor: Colors.card,
  },
  pressed: { opacity: 0.8 },
  texts: { flex: 1, gap: Spacing.one },
});
