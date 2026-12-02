import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { getMedicationForm, type Dose, type Medication } from '@/models';

import { AppText } from './app-text';
import { Card } from './card';
import { UndoDoseButton } from './dose-decision-buttons';
import { Icon } from './icon';
import { MedicationPhoto } from './medication-photo';
import { Pill } from './pill';
import { PrimaryButton } from './primary-button';
import { takenTime } from './status-chip';

type DoseDoneProps = {
  medication: Medication;
  takenAt: string | undefined;
  /** Az önce onaylandıysa teşekkür, önceden onaylıysa bilgi metni. */
  justConfirmed: boolean;
  nextDose: Dose | undefined;
  onHome: () => void;
  /** Doz atlandıysa (ADR-032) onay yerine "Bu doz atlandı" yazılır. */
  skipped?: boolean;
  /** "Geri al" gösterilir mi (dozun kendi günü veya onaydan sonraki 10 saniye)? */
  canUndo?: boolean;
  /** Onaydan sonraki 10 saniye: "Geri al" soru sormaz. */
  quickUndo?: boolean;
  onUndo?: () => Promise<unknown>;
};

/** Ekranın başlığı, rengi ve simgesi: atlandı, az önce onaylandı ya da önceden onaylıydı. */
function lookOf(medication: Medication, justConfirmed: boolean, skipped: boolean) {
  const form = getMedicationForm(medication.form);
  if (skipped) {
    return {
      title: 'Bu doz atlandı',
      detail: "Atlanan doz geçmişte 'Atlandı' görünür.",
      pill: 'Atlandı',
      icon: 'forward',
      color: Colors.textSecondary,
      soft: Colors.neutralSoft,
    } as const;
  }
  return {
    title: justConfirmed ? form.confirmedMessage() : form.alreadyConfirmedMessage(),
    detail: 'Dozunuz kaydedildi.',
    pill: 'Tamamlandı',
    icon: 'check',
    color: Colors.success,
    soft: Colors.successSoft,
  } as const;
}

type Look = ReturnType<typeof lookOf>;

/** Doz onaylandıktan (veya atlandıktan) sonraki ekran. */
export function DoseDone({
  medication,
  takenAt,
  justConfirmed,
  nextDose,
  onHome,
  skipped = false,
  canUndo = false,
  quickUndo = false,
  onUndo,
}: DoseDoneProps) {
  const insets = useSafeAreaInsets();
  const look = lookOf(medication, justConfirmed, skipped);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <ScrollView style={styles.flex} contentContainerStyle={styles.content}>
        <View style={[styles.glow, { backgroundColor: look.soft }]}>
          <View style={[styles.circle, { backgroundColor: look.color }]}>
            <Icon name={look.icon} size={64} color={Colors.textOnColor} />
          </View>
        </View>
        <View accessibilityLiveRegion="polite" style={styles.texts}>
          <AppText size="title" weight="bold" center accessibilityRole="header">
            {look.title}
          </AppText>
          <AppText color={Colors.textSecondary} center>
            {look.detail}
          </AppText>
        </View>
        <RecordSummary medication={medication} takenAt={takenAt} look={look} />
        <NextDoseCard nextDose={nextDose} />
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + Spacing.three }]}>
        {canUndo && onUndo ? (
          <UndoDoseButton onUndo={onUndo} quick={quickUndo} skipped={skipped} />
        ) : null}
        <PrimaryButton label="Ana sayfaya dön" icon="home" onPress={onHome} />
      </View>
    </View>
  );
}

/** Kayıt özeti: ilaç, kayıt saati ve kalan stok. */
function RecordSummary({
  medication,
  takenAt,
  look,
}: Pick<DoseDoneProps, 'medication' | 'takenAt'> & { look: Look }) {
  const stockLabel = getMedicationForm(medication.form).stockLabel(medication.stock);
  const time = takenTime(takenAt);
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <AppText size="small" weight="bold" color={Colors.textSecondary}>
          Kayıt özeti
        </AppText>
        <Pill
          label={look.pill}
          icon={look.icon}
          color={look.color}
          background={look.soft}
          align="center"
        />
      </View>
      <View style={styles.medication}>
        <MedicationPhoto medication={medication} />
        <View style={styles.flex}>
          <AppText size="subtitle" weight="bold">
            {medication.name}
          </AppText>
          <AppText color={Colors.textSecondary}>{medication.dose}</AppText>
          {time !== '' && <AppText weight="semibold">Kayıt saati: {time}</AppText>}
          {stockLabel && <AppText weight="semibold">{stockLabel}</AppText>}
        </View>
      </View>
    </Card>
  );
}

function NextDoseCard({ nextDose }: { nextDose: Dose | undefined }) {
  return (
    <Card style={[styles.card, styles.medication]}>
      <Icon name="clock" size={32} color={Colors.primary} />
      <View style={styles.flex}>
        <AppText weight="bold">
          {nextDose ? `Sıradaki ilacınız ${nextDose.time}` : 'Bugün bekleyen ilacınız yok'}
        </AppText>
        {nextDose && (
          <AppText color={Colors.textSecondary}>
            {[nextDose.medication.name, nextDose.medication.dose].filter(Boolean).join(' · ')}
          </AppText>
        )}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.screen,
    padding: Spacing.screen,
  },
  glow: {
    width: 168,
    height: 168,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.successSoft,
  },
  circle: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.success,
  },
  texts: {
    gap: Spacing.two,
  },
  card: {
    alignSelf: 'stretch',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
  },
  medication: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  footer: {
    gap: Spacing.three,
    paddingHorizontal: Spacing.screen,
    paddingTop: Spacing.three,
  },
});
