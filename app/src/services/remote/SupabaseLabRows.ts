import type { SupabaseClient } from '@supabase/supabase-js';

import { StorageError } from '@/errors';
import type { Database } from '@/types/database';
import type { LabRow } from '@/validation/lab-rows';

import type { LabRowsApi } from '../remote-ports';

type Backend = Pick<SupabaseClient<Database>, 'from'>;

const TABLE = 'lab_results';
const SEND_FAILED = 'Tahlil sunucuya gönderilemedi. İnternet bağlantınızı kontrol edin.';

/** Sunucu kuralının kodu → kullanıcıya gösterilecek ileti (ADR-042). */
const RULE_MESSAGES: Record<string, string> = {
  lab_quota: 'Tahlil alanınız doldu. Eski tahlillerden bazılarını silebilirsiniz.',
  lab_too_many: 'En fazla 200 tahlil saklanabilir. Eski tahlillerden bazılarını silebilirsiniz.',
};

/**
 * `lab_results` tablosunun Supabase sorguları (Adapter; ADR-041). İlaçtaki gibi her yazma
 * `.select('id')` ile yapılır: tetikleyici eski sürümü atlarsa boş dizi döner (`false`).
 */
export class SupabaseLabRows implements LabRowsApi {
  private readonly db: Backend;

  constructor(db: Backend) {
    this.db = db;
  }

  async list(ownerId: string): Promise<unknown[]> {
    const { data, error } = await this.db
      .from(TABLE)
      .select('*')
      .eq('owner_id', ownerId)
      .is('deleted_at', null)
      .order('taken_on', { ascending: false });
    if (error) throw this.failure('Tahliller sunucudan okunamadı', error);
    return data;
  }

  async write(row: LabRow): Promise<boolean> {
    const { data, error } = await this.db
      .from(TABLE)
      .upsert(row, { onConflict: 'id' })
      .select('id');
    if (error) throw this.failure('Tahlil sunucuya yazılamadı', error);
    return data.length > 0;
  }

  async softDelete(id: string, at: string): Promise<boolean> {
    const { data, error } = await this.db
      .from(TABLE)
      .update({ deleted_at: at, updated_at: at })
      .eq('id', id)
      .select('id');
    if (error) throw this.failure('Tahlil sunucuda silinemedi', error);
    return data.length > 0;
  }

  async fetch(id: string): Promise<unknown> {
    const { data, error } = await this.db.from(TABLE).select('*').eq('id', id).maybeSingle();
    if (error) throw this.failure('Tahlil sunucudan okunamadı', error);
    return data;
  }

  async changedSince(ownerId: string, cursor: string | null): Promise<unknown[]> {
    let query = this.db.from(TABLE).select('*').eq('owner_id', ownerId);
    if (cursor) query = query.gt('server_updated_at', cursor);
    const { data, error } = await query.order('server_updated_at').limit(500);
    if (error) throw this.failure('Tahlil değişiklikleri sunucudan okunamadı', error);
    return data;
  }

  private failure(message: string, cause: { message: string }) {
    const rule = Object.keys(RULE_MESSAGES).find((code) => cause.message.includes(code));
    const userMessage = rule ? (RULE_MESSAGES[rule] ?? SEND_FAILED) : SEND_FAILED;
    return new StorageError(`${message}: ${cause.message}`, userMessage, { cause });
  }
}
