import { StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

import { AppText } from './app-text';
import { Icon } from './icon';
import { PrimaryButton } from './primary-button';
import { SecondaryButton } from './secondary-button';

type VeryEarlyPromptProps = {
  /** Dozun saati, HH:mm. */
  time: string;
  onYes: () => void;
  onNo: () => void;
};

/**
 * Doz saatinden 2 saatten önce basılınca sorulan soru (ADR-030). İki büyük düğme alt alta
 * ve aynı boydadır; "Hayır" hiçbir şey yazmaz. Tıbbi yorum yapılmaz, yalnızca saat söylenir.
 */
export function VeryEarlyPrompt({ time, onYes, onNo }: VeryEarlyPromptProps) {
  return (
    <View style={styles.container} accessibilityViewIsModal>
      <View style={styles.iconCircle}>
        <Icon name="clock" size={48} color={Colors.primary} />
      </View>
      <AppText size="title" weight="bold" center accessibilityRole="header">
        {`Bu dozun saati ${time}. Şimdi almak istediğinize emin misiniz?`}
      </AppText>
      <View style={styles.actions}>
        <PrimaryButton label="Evet, aldım" icon="check" onPress={onYes} />
        <SecondaryButton label="Hayır, yanlışlıkla bastım" icon="close" onPress={onNo} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.four,
    padding: Spacing.screen,
    backgroundColor: Colors.background,
  },
  iconCircle: {
    width: 96,
    height: 96,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.accentSoft,
  },
  actions: {
    alignSelf: 'stretch',
    gap: Spacing.three,
  },
});
