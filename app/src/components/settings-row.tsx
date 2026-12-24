import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Icon, type IconName } from './icon';

type SettingsRowProps = {
  icon: IconName;
  label: string;
  value?: string;
  /** Verilmezse satır pasiftir. */
  onPress?: () => void;
  /** Şu an kullanılamıyor; nedeni `value`'da yazar (örn. "Bunun için rıza gerekir"). */
  disabled?: boolean;
  danger?: boolean;
};

/** Normal ve tehlikeli (ör. çıkış) satırın renkleri. */
const NORMAL_TONE = { text: Colors.text, icon: Colors.primary, tile: Colors.primarySoft };
const DANGER_TONE = { text: Colors.danger, icon: Colors.danger, tile: Colors.dangerSoft };

/** Ayarlar satırı; kullanılamayanlar (`disabled`) basılamaz ve ekran okuyucuya pasif bildirilir. */
export function SettingsRow({ icon, label, value, onPress, danger, disabled }: SettingsRowProps) {
  const tone = danger ? DANGER_TONE : NORMAL_TONE;
  const inactive = !!disabled;
  const opens = !!onPress && !inactive;
  return (
    <Pressable
      accessibilityRole={onPress || inactive ? 'button' : 'text'}
      accessibilityLabel={[label, value].filter(Boolean).join(', ')}
      accessibilityState={{ disabled: inactive }}
      disabled={!opens}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.tile, { backgroundColor: tone.tile }]}>
        <Icon name={icon} size={24} color={tone.icon} />
      </View>
      <View style={styles.body}>
        <View style={styles.texts}>
          <AppText weight="semibold" color={tone.text}>
            {label}
          </AppText>
          {value && (
            <AppText size="small" color={Colors.textSecondary}>
              {value}
            </AppText>
          )}
        </View>
      </View>
      {opens && <Icon name="forward" size={20} color={Colors.textSecondary} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two,
  },
  pressed: {
    opacity: 0.7,
  },
  tile: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  body: {
    flex: 1,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.one,
  },
  texts: {
    flexShrink: 1,
  },
});
