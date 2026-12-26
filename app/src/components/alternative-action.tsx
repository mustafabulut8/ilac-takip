import { StyleSheet, View } from 'react-native';

import type { IconName } from '@/components/icon';
import { Colors, Spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { SecondaryButton } from './secondary-button';

type AlternativeActionProps = {
  /** Düğmenin üstündeki kısa soru ("Zaten hesabım var"). */
  prompt: string;
  label: string;
  onPress: () => void;
  icon?: IconName;
  /** Dar ekranlarda 48pt yükseklik (en küçük dokunma alanı). */
  compact?: boolean;
};

/**
 * Ana düğmenin altındaki ikinci yol: ortalanmış küçük soru, altında tam genişlikte
 * çerçeveli düğme. Tek satırlık "soru · bağlantı" en büyük yazıda ortadan bölünüyordu.
 */
export function AlternativeAction({
  prompt,
  label,
  onPress,
  icon,
  compact,
}: AlternativeActionProps) {
  return (
    <View style={styles.container}>
      <AppText size="small" center color={Colors.textSecondary}>
        {prompt}
      </AppText>
      <SecondaryButton label={label} icon={icon} compact={compact} onPress={onPress} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: Spacing.two,
  },
});
