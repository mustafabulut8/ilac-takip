import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { useLabForm } from '@/hooks/useLabForm';
import { useLabPagePicker } from '@/hooks/useLabPagePicker';

import { AppText } from '../app-text';
import { FieldError } from '../form/field-error';
import { FormScreen } from '../form-screen';
import { IconButton } from '../icon-button';
import { PrimaryButton } from '../primary-button';
import { LabDateField } from './lab-date-field';
import { LabInfoFields } from './lab-info-fields';
import { LabPageSources } from './lab-page-sources';
import { LabPageThumb } from './lab-page-thumb';
import type { LabRoutes } from './lab-routes';

type LabAddScreenProps = {
  routes: LabRoutes;
  /** Sade mod: yalnızca fotoğraf ve büyük yazılı tarih; tür "Diğer", başlık önerilen. */
  simple?: boolean;
  /** Aile: "Ayşe için" gibi alt başlık. */
  subtitle?: string;
};

/** Tahlil ekleme: sayfalar, sonra bilgiler, Kaydet (ADR-041). */
export function LabAddScreen({ routes, simple, subtitle }: LabAddScreenProps) {
  const form = useLabForm({ kind: 'add' });
  const picker = useLabPagePicker({
    room: 10 - form.pages.length,
    onPicked: form.addPages,
    onError: (message) => form.setPickerError(message),
  });

  const save = async () => {
    const lab = await form.save();
    if (lab) router.replace(routes.detail(lab.id));
  };

  return (
    <FormScreen
      title="Tahlil ekle"
      subtitle={
        subtitle ??
        (simple ? 'Tahlil sonucunun fotoğrafını çekin veya galeriden seçin.' : undefined)
      }>
      <View style={styles.section}>
        <AppText size="subtitle" weight="bold" accessibilityRole="header">
          {form.pages.length > 0 ? `Sayfalar (${form.pages.length})` : 'Sayfalar'}
        </AppText>
        <View style={styles.pages}>
          {form.pages.map((page, index) => (
            <View key={`${page.uri}-${index}`} style={styles.page}>
              <LabPageThumb uri={page.uri} isPdf={page.kind === 'pdf'} name={page.name} />
              <IconButton
                icon="trash"
                accessibilityLabel={`${index + 1}. sayfayı kaldır`}
                color={Colors.danger}
                onPress={() => form.removePage(index)}
              />
            </View>
          ))}
        </View>
        <LabPageSources
          simple={simple}
          disabled={!form.canAddPages}
          onCamera={picker.takePhoto}
          onGallery={picker.pickPhotos}
          onDocument={simple ? undefined : picker.pickDocuments}
        />
        <FieldError message={form.fieldErrors.files} />
      </View>

      {simple && (
        <LabDateField
          value={form.dateText}
          onChange={form.setDateText}
          onToday={form.setToday}
          error={form.fieldErrors.takenOn}
          large
        />
      )}
      {!simple && (
        <LabInfoFields
          draft={form.draft}
          errors={form.fieldErrors}
          titleSuggestion={form.titleSuggestion}
          onChange={form.setField}
          onToggleKind={form.toggleKind}
          date={{ text: form.dateText, onChange: form.setDateText, onToday: form.setToday }}
        />
      )}

      <FieldError message={form.error} />
      <PrimaryButton
        label={form.busy ? 'Kaydediliyor…' : 'Kaydet'}
        icon="check"
        disabled={form.busy}
        onPress={save}
      />
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  section: { gap: Spacing.three },
  pages: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three },
  page: { alignItems: 'center', gap: Spacing.one },
});
