import { router } from 'expo-router';

import { useLabForm } from '@/hooks/useLabForm';

import { FormScreen } from '../form-screen';
import { LabForm } from './lab-form';
import { LabNotFound } from './lab-not-found';

type LabEditScreenProps = {
  id: string;
  /** Sade mod: aynı form, büyük yazı ve yalnızca tarih. */
  simple?: boolean;
};

/** Tahlilin bilgilerini düzenleme (ortak `LabForm`); sayfalar detay ekranında yönetilir. */
export function LabEditScreen({ id, simple }: LabEditScreenProps) {
  const form = useLabForm({ kind: 'edit', id });
  if (!form.exists) return <LabNotFound />;

  const save = async () => {
    if (await form.save()) router.back();
  };

  return (
    <FormScreen title="Bilgileri düzenle">
      <LabForm form={form} simple={simple} onSave={save} />
    </FormScreen>
  );
}
