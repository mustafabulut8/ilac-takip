// e2e betiklerinin ortak parçaları: test hesaplarıyla giriş ve hata denetimi. Hesaplar
// .env.test'ten okunur; secret anahtar kullanılmaz, istekler uygulamadaki gibi RLS'ten geçer.
import { createClient } from '@supabase/supabase-js';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';

export const APP = resolve(dirname(fileURLToPath(import.meta.url)), '..');

const env = {};
for (const file of ['.env', '.env.test']) {
  const path = join(APP, file);
  if (existsSync(path)) Object.assign(env, parseEnv(readFileSync(path, 'utf8')));
}

function required(name) {
  if (!env[name]) throw new Error(`${name} eksik (.env veya .env.test).`);
  return env[name];
}

export async function signIn(key) {
  const db = createClient(
    required('EXPO_PUBLIC_SUPABASE_URL'),
    required('EXPO_PUBLIC_SUPABASE_ANON_KEY'),
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
  const { data, error } = await db.auth.signInWithPassword({
    email: required(`RLS_${key}_EMAIL`),
    password: required(`RLS_${key}_PASSWORD`),
  });
  if (error || !data.user) throw new Error(`${key} hesabıyla giriş yapılamadı: ${error?.message}`);
  return { id: data.user.id, db };
}

export function check(result, what) {
  if (result.error) throw new Error(`${what}: ${result.error.message}`);
  return result.data;
}

export async function hasConsent(user) {
  const rows = check(
    await user.db
      .from('health_consent_events')
      .select('action')
      .order('created_at', { ascending: false })
      .limit(1),
    'rıza okunamadı',
  );
  return rows[0]?.action === 'granted';
}
