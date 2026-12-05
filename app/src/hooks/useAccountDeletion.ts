import { useState } from 'react';

import { AuthError } from '@/errors';

import { useAuth } from './useAuth';
import { useFormSubmit } from './useFormSubmit';
import { useOnline } from './useOnline';

/**
 * "Hesabımı sil" ekranı (ADR-037): şifre, internet durumu ve silme. Başarılı olunca oturum
 * kapanır; kök düzen kendiliğinden hoş geldiniz ekranına gider.
 */
export function useAccountDeletion() {
  const { deleteAccount } = useAuth();
  const online = useOnline();
  const [password, setPassword] = useState('');
  const { submit, busy, error } = useFormSubmit();
  const [passwordError, setPasswordError] = useState<string | undefined>();

  const run = () =>
    submit(async () => {
      setPasswordError(undefined);
      try {
        await deleteAccount(password);
      } catch (caught) {
        // Boş veya yanlış şifre alanın altında; diğer hatalar formun altında.
        if (caught instanceof AuthError && caught.kind === 'invalid_credentials') {
          setPasswordError(caught.userMessage);
          return;
        }
        throw caught;
      }
    });

  return {
    password,
    setPassword: (text: string) => {
      setPassword(text);
      setPasswordError(undefined);
    },
    online,
    submit: run,
    busy,
    passwordError,
    error,
  };
}
