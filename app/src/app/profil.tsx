import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { FieldError } from '@/components/form/field-error';
import { TextField } from '@/components/form/text-field';
import { FormScreen } from '@/components/form-screen';
import { PrimaryButton } from '@/components/primary-button';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useFormSubmit } from '@/hooks/useFormSubmit';
import { MAX_NAME_LENGTH } from '@/models';

/** Ayarlar > Profil: adı değiştirme. Sade modda da aynı ekran (yazı boyları temadan). */
export default function ProfileScreen() {
  const { profile, updateName } = useAuth();
  const { busy, fieldErrors, error, submit, clearField } = useFormSubmit<'name'>();
  const [name, setName] = useState(profile?.name ?? '');

  const onSave = async () => {
    if (await submit(() => updateName(name))) router.back();
  };

  return (
    <FormScreen
      fallback="/ayarlar"
      title="Profil"
      subtitle="Adınız selamlamada ve yakınlarınızın ekranında görünür.">
      <TextField
        label="Adınız"
        value={name}
        placeholder="Örn. Ayşe Yılmaz"
        onChangeText={(text) => {
          setName(text);
          clearField('name');
        }}
        error={fieldErrors.name}
        inputProps={{ autoComplete: 'name', textContentType: 'name', maxLength: MAX_NAME_LENGTH }}
      />
      <View style={styles.actions}>
        <FieldError message={error} />
        <PrimaryButton
          label={busy ? 'Kaydediliyor…' : 'Kaydet'}
          icon="check"
          onPress={onSave}
          disabled={busy}
        />
      </View>
    </FormScreen>
  );
}

const styles = StyleSheet.create({
  actions: {
    gap: Spacing.three,
  },
});
