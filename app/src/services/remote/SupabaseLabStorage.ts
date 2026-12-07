import type { SupabaseClient } from '@supabase/supabase-js';

import { StorageError } from '@/errors';
import type { Database } from '@/types/database';

import type { LabStorageApi, StoredObject } from '../remote-ports';

const BUCKET = 'lab-files';
/** Bir klasörde en fazla: 10 sayfa ve küçük resimleri; sahibin klasöründe tahlil klasörleri. */
const LIST_LIMIT = 1000;

function fail(action: string, message: string): never {
  throw new StorageError(
    `Tahlil dosyası ${action}: ${message}`,
    'Tahlil dosyası gönderilemedi. İnternet bağlantınızı kontrol edin.',
  );
}

/**
 * Özel `lab-files` kovası (Adapter; ADR-041, ADR-042). Yol `{sahip}/{tahlil}/{dosya}`.
 * Erişim kuralları sunucudadır: sahip ve bağlı aile görür; aile yalnızca kendi eklediği
 * tahlilin klasörüne yazar ve siler (RLS testleri).
 */
export class SupabaseLabStorage implements LabStorageApi {
  private readonly db: Pick<SupabaseClient<Database>, 'storage'>;
  private readonly readBytes: (localUri: string) => Promise<ArrayBuffer>;

  constructor(
    db: Pick<SupabaseClient<Database>, 'storage'>,
    readBytes: (localUri: string) => Promise<ArrayBuffer>,
  ) {
    this.db = db;
    this.readBytes = readBytes;
  }

  async upload(path: string, localUri: string, contentType: string) {
    const bytes = await this.readBytes(localUri);
    const { error } = await this.db.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType, upsert: true });
    if (error) fail('yüklenemedi', error.message);
  }

  async remove(paths: string[]) {
    if (paths.length === 0) return;
    const { error } = await this.db.storage.from(BUCKET).remove(paths);
    if (error) fail('silinemedi', error.message);
  }

  /** Klasördeki dosyalar (alt klasörler, `id` boş olanlar, alınmaz). */
  async list(folder: string): Promise<StoredObject[]> {
    const { data, error } = await this.db.storage.from(BUCKET).list(folder, { limit: LIST_LIMIT });
    if (error) fail('listelenemedi', error.message);
    return data
      .filter((item) => item.id !== null)
      .map((item) => ({ path: `${folder}/${item.name}`, createdAt: item.created_at ?? null }));
  }

  /** Sahibin klasöründeki alt klasörler: tahlil kimlikleri. */
  async folders(ownerId: string): Promise<string[]> {
    const { data, error } = await this.db.storage.from(BUCKET).list(ownerId, { limit: LIST_LIMIT });
    if (error) fail('listelenemedi', error.message);
    return data.filter((item) => item.id === null).map((item) => item.name);
  }

  async signedUrl(path: string, expiresInSeconds: number) {
    const { data, error } = await this.db.storage
      .from(BUCKET)
      .createSignedUrl(path, expiresInSeconds);
    if (error) fail('adresi alınamadı', error.message);
    return data.signedUrl;
  }
}
