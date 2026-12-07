import { StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import {
  LAB_KIND_LABELS,
  LAB_KINDS,
  LAB_TEXT_LIMITS,
  type LabKind,
  type LabResultDraft,
} from '@/models';

import { AppText } from '../app-text';
import { Chip, ChipGroup } from '../chip-group';
import { FieldError } from '../form/field-error';
import { TextField } from '../form/text-field';
import { LabDateField } from './lab-date-field';

type LabInfoFieldsProps = {
  draft: LabResultDraft;
  errors: Partial<Record<keyof LabResultDraft, string>>;
  titleSuggestion: string;
  onChange: <K extends keyof LabResultDraft>(field: K, value: LabResultDraft[K]) => void;
  onToggleKind: (kind: LabKind) => void;
  date: { text: string; onChange: (text: string) => void; onToday: () => void };
};

/** Tahlil bilgileri: tarih (zorunlu), tür, başlık, yer ve not. Değer alanı yoktur (ADR-028). */
export function LabInfoFields({
  draft,
  errors,
  titleSuggestion,
  onChange,
  onToggleKind,
  date,
}: LabInfoFieldsProps) {
  return (
    <View style={styles.fields}>
      <LabDateField
        value={date.text}
        onChange={date.onChange}
        onToday={date.onToday}
        error={errors.takenOn}
      />
      <View style={styles.group}>
        <AppText weight="bold">Tür (birden çok seçilebilir)</AppText>
        <ChipGroup>
          {LAB_KINDS.map((kind) => (
            <Chip
              key={kind}
              label={LAB_KIND_LABELS[kind]}
              accessibilityLabel={`Tür ${LAB_KIND_LABELS[kind]}`}
              multiple
              selected={draft.kinds.includes(kind)}
              onPress={() => onToggleKind(kind)}
            />
          ))}
        </ChipGroup>
        <FieldError message={errors.kinds} />
      </View>
      <TextField
        label="Başlık"
        hint="Boş bırakırsanız önerilen başlık kullanılır"
        placeholder={titleSuggestion}
        value={draft.title}
        onChangeText={(text) => onChange('title', text)}
        error={errors.title}
        inputProps={{ maxLength: LAB_TEXT_LIMITS.title }}
      />
      <TextField
        label="Yer (isteğe bağlı)"
        placeholder="Hastane veya laboratuvar"
        value={draft.place}
        onChangeText={(text) => onChange('place', text)}
        error={errors.place}
        inputProps={{ maxLength: LAB_TEXT_LIMITS.place }}
      />
      <TextField
        label="Not (isteğe bağlı)"
        placeholder="Örn. Doktora götürülecek"
        value={draft.note}
        onChangeText={(text) => onChange('note', text)}
        error={errors.note}
        inputProps={{ maxLength: LAB_TEXT_LIMITS.note, multiline: true }}
      />
      <AppText color={Colors.textSecondary}>
        Tahlil değerlerini buraya yazmanız gerekmez; uygulama sonuçları okumaz.
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  fields: { gap: Spacing.four },
  group: { gap: Spacing.two },
});
