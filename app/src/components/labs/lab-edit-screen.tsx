import { router } from 'expo-router';

import { useLabForm } from '@/hooks/useLabForm';

import { FieldError } from '../form/field-error';
import { FormScreen } from '../form-screen';
import { PrimaryButton } from '../primary-button';
import { LabInfoFields } from './lab-info-fields';
import { LabNotFound } from './lab-not-found';

/** Tahlilin bilgilerini düzenleme; sayfalar detay ekranında yönetilir. */
export function LabEditScreen({ id }: { id: string }) {
  const form = useLabForm({ kind: 'edit', id });
  if (!form.exists) return <LabNotFound />;

  const save = async () => {
    if (await form.save()) router.back();
  };

  return (
    <FormScreen title="Bilgileri düzenle">
      <LabInfoFields
        draft={form.draft}
        errors={form.fieldErrors}
        titleSuggestion={form.titleSuggestion}
        onChange={form.setField}
        onToggleKind={form.toggleKind}
        date={{ text: form.dateText, onChange: form.setDateText, onToday: form.setToday }}
      />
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
