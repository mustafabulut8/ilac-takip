import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import type { LabFormState } from '@/hooks/useLabForm';
import { LAB_KIND_LABELS, LAB_KINDS, LAB_TEXT_LIMITS } from '@/models';

import { AppText } from '../app-text';
import { Chip, ChipGroup } from '../chip-group';
import { DateField } from '../form/date-field';
import { FieldError } from '../form/field-error';
import { TextField } from '../form/text-field';
import { PrimaryButton } from '../primary-button';

type LabFormProps = {
  form: LabFormState;
  onSave: () => void;
  /** Kaydedilemiyorsa (aile, internet yok) düğme kapalı. */
  disabled?: boolean;
  /**
   * Sade mod: aynı form, yalnızca büyük yazı ve daha az alan (tarih). Tür "Diğer", başlık
   * önerilen kalır; düzenlemede diğer bilgiler korunur.
   */
  simple?: boolean;
  /** Eklemede bilgilerin üstündeki sayfalar bölümü. */
  children?: ReactNode;
};

/**
 * Bütün tahlil ekle/düzenle ekranlarının tek formu (hasta Standart ve Sade, aile; ADR-041).
 * Tarih ortak `DateField` ile yazılır; değer alanı yoktur (ADR-028).
 */
export function LabForm({ form, onSave, simple = false, disabled, children }: LabFormProps) {
  return (
    <View testID="lab-form" style={styles.form}>
      {children}
      <DateField label="Tahlil tarihi" large={simple} {...form.date} />
      {!simple && <LabDetailFields form={form} />}
      <FieldError message={form.error} />
      <PrimaryButton
        label={form.busy ? 'Kaydediliyor…' : 'Kaydet'}
        icon="check"
        disabled={form.busy || disabled}
        onPress={onSave}
      />
    </View>
  );
}

/** Standart ve aile: tür (birden çok), başlık, yer ve not. */
function LabDetailFields({ form }: { form: LabFormState }) {
  const { draft, fieldErrors: errors, setField } = form;
  return (
    <>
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
              onPress={() => form.toggleKind(kind)}
            />
          ))}
        </ChipGroup>
        <FieldError message={errors.kinds} />
      </View>
      <TextField
        label="Başlık"
        hint="Boş bırakırsanız önerilen başlık kullanılır."
        placeholder={form.titleSuggestion}
        value={draft.title}
        onChangeText={(text) => setField('title', text)}
        error={errors.title}
        inputProps={{ maxLength: LAB_TEXT_LIMITS.title }}
      />
      <TextField
        label="Yer (isteğe bağlı)"
        placeholder="Hastane veya laboratuvar"
        value={draft.place}
        onChangeText={(text) => setField('place', text)}
        error={errors.place}
        inputProps={{ maxLength: LAB_TEXT_LIMITS.place }}
      />
      <TextField
        label="Not (isteğe bağlı)"
        placeholder="Örn. Doktora götürülecek"
        value={draft.note}
        onChangeText={(text) => setField('note', text)}
        error={errors.note}
        inputProps={{ maxLength: LAB_TEXT_LIMITS.note, multiline: true }}
      />
      <AppText color={Colors.textSecondary}>
        Tahlil değerlerini buraya yazmanız gerekmez; uygulama sonuçları okumaz.
      </AppText>
    </>
  );
}

const styles = StyleSheet.create({
  form: { gap: Spacing.four },
  group: { gap: Spacing.two },
});
