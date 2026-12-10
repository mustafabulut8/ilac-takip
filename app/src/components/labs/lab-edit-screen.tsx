import { router } from 'expo-router';

import { useLabForm } from '@/hooks/useLabForm';

import { FormScreen } from '../form-screen';
import { OfflineNotice } from '../needs-internet';
import { LabForm } from './lab-form';
import { LabNotFound } from './lab-not-found';

type LabEditScreenProps = {
  id: string;
  /** Sade mod: aynı form, büyük yazı ve yalnızca tarih. */
  simple?: boolean;
  /** Kaydedilemiyorsa nedeni (aile: internet yok); formun üstünde yazar, Kaydet kapanır. */
  blockedNote?: string | null;
};

/** Tahlilin bilgilerini düzenleme (ortak `LabForm`); sayfalar detay ekranında yönetilir. */
export function LabEditScreen({ id, simple, blockedNote }: LabEditScreenProps) {
  const form = useLabForm({ kind: 'edit', id });
  if (!form.exists) return <LabNotFound />;

  const save = async () => {
    if (await form.save()) router.back();
  };

  return (
    <FormScreen title="Bilgileri düzenle">
      <LabForm form={form} simple={simple} onSave={save} disabled={Boolean(blockedNote)}>
        {blockedNote ? <OfflineNotice title={blockedNote} /> : null}
      </LabForm>
    </FormScreen>
  );
}
