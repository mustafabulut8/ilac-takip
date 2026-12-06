import { useState } from 'react';

import { syncService } from '@/services';

import { useAuth } from './useAuth';
import { useFormSubmit } from './useFormSubmit';

/**
 * Çıkış: önce gönderilmeyi bekleyen değişiklikler birkaç saniye içinde gönderilmeye
 * çalışılır. Kalan kayıt varsa çıkmadan önce haber verilir; ikinci onayda beklemeden çıkılır.
 * Kalan kayıtlar silinmez, aynı kişi yeniden girince gönderilir.
 */
export function useSignOut() {
  const { signOut } = useAuth();
  const submit = useFormSubmit();
  const [pending, setPending] = useState<number | null>(null);

  const confirm = async () => {
    await submit.submit(async () => {
      if (pending === null) {
        const left = await syncService.flush();
        if (left > 0) {
          setPending(left);
          return;
        }
      }
      await signOut();
    });
  };

  const reset = () => setPending(null);

  return {
    confirm,
    reset,
    pending,
    notice:
      pending === null
        ? null
        : `Gönderilmemiş ${pending} kayıt var; internete bağlanınca gönderilir.`,
    busy: submit.busy,
    error: submit.error,
  };
}
