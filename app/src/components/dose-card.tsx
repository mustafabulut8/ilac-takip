import { Pressable, StyleSheet, View } from 'react-native';

import { SIDE_BY_SIDE_MAX_FONT_SCALE } from '@/constants/layout';
import { Colors, MinTouchSize, Radius, Shadow, Spacing } from '@/constants/theme';
import { useFontScale } from '@/hooks/useFontScale';
import {
  displayNameOf,
  doseTimingLabel,
  getMedicationForm,
  MEAL_TIMING_LABELS,
  type Dose,
} from '@/models';
import { formatDate } from '@/utils/date';
import { DAY_PERIOD_LABELS, dayPeriodOf } from '@/utils/time';

import { AppText } from './app-text';
import { Icon } from './icon';
import { ListenButton } from './listen-button';
import { MedicationPhoto } from './medication-photo';
import { Pill } from './pill';
import { PrimaryButton } from './primary-button';
import { StatusChip, statusLook } from './status-chip';

type DoseCardProps = {
  dose: Dose;
  /** Verilmezse kart dokunulamaz (Geçmiş). */
  onPress?: () => void;
  /** Verilirse dünden kalan dozda saatin önüne "Dün" yazılır. */
  now?: Date;
  /** Sıradaki doz vurgulanır ve onay butonu gösterilir. */
  isNext?: boolean;
  /** Verilirse "Dinle" düğmesi çıkar (Bugün); Geçmiş'te yoktur. */
  onListen?: () => void;
};

/**
 * Kartta görünen ve ekran okuyucunun söylediği saat. Gece yarısından sonra dünün 23:50
 * dozu bugünün 23:50 dozuyla karışmasın diye önüne "Dün" eklenir.
 */
function timeTextsOf({ date, time }: Dose, now?: Date) {
  const fromYesterday = !!now && date < formatDate(now);
  return {
    shown: `${fromYesterday ? 'Dün · ' : ''}${time} · ${DAY_PERIOD_LABELS[dayPeriodOf(time)]}`,
    spoken: `${fromYesterday ? 'dün ' : ''}saat ${time}`,
  };
}

function detailOf({ dose, mealTiming }: Dose['medication']) {
  const meal = mealTiming === 'any' ? '' : MEAL_TIMING_LABELS[mealTiming];
  return [dose, meal].filter(Boolean).join(' · ');
}

type DoseCardActionsProps = {
  dose: Dose;
  name: string;
  onListen?: () => void;
  /** Yalnızca sıradaki dozda: "Şimdi aldım". */
  onConfirm?: () => void;
};

/** Kartın altındaki düğmeler: "Dinle" (Bugün) ve sıradaki dozda onay. */
function DoseCardActions({ dose, name, onListen, onConfirm }: DoseCardActionsProps) {
  return (
    <>
      {onListen && <ListenButton medicationName={name} time={dose.time} onListen={onListen} />}
      {onConfirm && (
        <PrimaryButton
          label={`Şimdi ${getMedicationForm(dose.medication.form).confirmLabel()}`}
          icon="check"
          onPress={onConfirm}
        />
      )}
    </>
  );
}

export function DoseCard({ dose, onPress, isNext, now, onListen }: DoseCardProps) {
  const { medication } = dose;
  const look = statusLook(dose);
  // Yazı büyükse fotoğraf üstte, yazılar tam genişlikte (dar sütunda kelime bölünmesin).
  const stacked = useFontScale() > SIDE_BY_SIDE_MAX_FONT_SCALE;
  const detail = detailOf(medication);
  const times = timeTextsOf(dose, now);
  const name = displayNameOf(medication);
  const timing = doseTimingLabel(dose);

  return (
    <View style={[styles.card, isNext && styles.next]}>
      {isNext && <View style={styles.accentBar} />}
      <Pressable
        accessibilityRole={onPress ? 'button' : undefined}
        accessible
        accessibilityLabel={[name, detail, times.spoken, look.label, timing]
          .filter(Boolean)
          .join(', ')}
        disabled={!onPress || dose.status === 'yarin'}
        onPress={onPress}
        testID="doz-karti-ust"
        style={({ pressed }) => [styles.row, stacked && styles.stacked, pressed && styles.pressed]}>
        <MedicationPhoto medication={medication} />
        <View style={styles.details}>
          {isNext && (
            <Pill label="Sıradaki doz" color={Colors.text} background={Colors.accentSoft} />
          )}
          <AppText size="subtitle" weight="bold">
            {name}
          </AppText>
          {detail !== '' && <AppText color={Colors.textSecondary}>{detail}</AppText>}
          <View style={styles.time}>
            <Icon name="clock" size={20} color={Colors.primary} />
            <AppText weight="semibold">{times.shown}</AppText>
          </View>
          <StatusChip dose={dose} />
          {timing && <AppText color={Colors.textSecondary}>{timing}</AppText>}
        </View>
      </Pressable>
      <DoseCardActions
        dose={dose}
        name={name}
        onListen={onListen}
        onConfirm={isNext ? onPress : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: Spacing.three,
    padding: Spacing.screen,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    boxShadow: Shadow.card,
  },
  next: {
    overflow: 'hidden',
    paddingTop: Spacing.screen + 6,
    boxShadow: Shadow.activeCard,
  },
  accentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 6,
    backgroundColor: Colors.accent,
  },
  row: {
    flexDirection: 'row',
    gap: Spacing.three,
    // İçerik zaten daha yüksek; en küçük dokunma alanı yine de garanti edilir.
    minHeight: MinTouchSize,
  },
  stacked: { flexDirection: 'column' },
  pressed: {
    opacity: 0.7,
  },
  details: {
    flex: 1,
    gap: 6,
  },
  time: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
});
