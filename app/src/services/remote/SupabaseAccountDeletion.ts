import type { SupabaseClient } from '@supabase/supabase-js';

import { AppError, AuthError } from '@/errors';
import type { Database } from '@/types/database';
import { normalizeEmail } from '@/validation/auth-input';

import { toAuthError } from '../auth-errors';
import type { AccountDeletionApi } from '../remote-ports';

const FUNCTION_NAME = 'hesabi-sil';

/** Fonksiyonun hata gövdesindeki kod ("stale_session" gibi); okunamazsa `null`. */
async function errorCodeOf(error: { context?: unknown }): Promise<string | null> {
  const response = error.context;
  if (!(response instanceof Response)) return null;
  const body: unknown = await response.json().catch(() => null);
  return body && typeof body === 'object' && 'error' in body && typeof body.error === 'string'
    ? body.error
    : null;
}

/** Hesap silme adaptörü (ADR-037): şifre Auth ile doğrulanır, silme Edge Function'dadır. */
export class SupabaseAccountDeletion implements AccountDeletionApi {
  private readonly db: SupabaseClient<Database>;

  constructor(db: SupabaseClient<Database>) {
    this.db = db;
  }

  /** Şifreyle yeniden giriş: hem şifreyi doğrular hem de fonksiyonun istediği taze oturumu verir. */
  async reauthenticate(email: string, password: string) {
    const { error } = await this.db.auth.signInWithPassword({
      email: normalizeEmail(email),
      password,
    });
    if (error) throw toAuthError(error);
  }

  async deleteAccount() {
    const { error } = await this.db.functions.invoke(FUNCTION_NAME, { method: 'POST' });
    if (!error) return;
    const code = await errorCodeOf(error);
    if (code === 'stale_session' || code === 'unauthorized') {
      throw new AuthError(
        'session_expired',
        `Hesap silinemedi: ${code}`,
        'Oturumun süresi doldu. Şifrenizi yeniden yazıp tekrar deneyin.',
      );
    }
    throw new AppError(
      `Hesap silinemedi: ${code ?? error.message}`,
      'Hesabınız silinemedi. İnternet bağlantınızı kontrol edip yeniden deneyin.',
    );
  }
}
