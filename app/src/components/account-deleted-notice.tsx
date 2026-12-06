import { useAuth } from '@/hooks/useAuth';

import { Banner } from './banner';

/** Hesap az önce silindiyse hoş geldiniz ekranında gösterilen bilgi (ADR-037). */
export function AccountDeletedNotice() {
  const { accountDeleted } = useAuth();
  if (!accountDeleted) return null;
  return (
    <Banner
      tone="success"
      icon="check"
      title="Hesabınız silindi"
      detail="Bu telefondaki bilgileriniz de silindi."
    />
  );
}
