// Edge Function `aile-bildirimi` (tur3-plan D1, ADR-033). pg_cron 5 dakikada bir çağırır.
// JWT doğrulaması kapalıdır (verify_jwt = false); çağrı `x-cron-secret` başlığıyla doğrulanır.
// Gizli değer fonksiyonun secrets'ında (CRON_SECRET) ve Vault'ta durur; kodda yoktur.
// Veritabanına service_role ile bağlanır; bu anahtar yalnızca Edge Function ortamındadır.
import { createClient } from 'npm:@supabase/supabase-js@2';

import { runFamilyAlertJob, type AlertJobDb } from './job.ts';

/** Zamanlamaya dayalı karşılaştırmayla sırrın tahmin edilmemesi için sabit süreli eşitlik. */
function sameSecret(given: string | null, expected: string) {
  if (!given || given.length !== expected.length) return false;
  let difference = 0;
  for (let index = 0; index < expected.length; index += 1) {
    difference |= given.charCodeAt(index) ^ expected.charCodeAt(index);
  }
  return difference === 0;
}

function supabaseDb(): AlertJobDb {
  const db = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    { auth: { persistSession: false } },
  );
  return {
    patients: () => db.rpc('family_alert_patients'),
    medications: (patientId) =>
      db.from('medications').select('*').eq('owner_id', patientId).is('deleted_at', null),
    doseLogs: (patientId, from, to) =>
      db
        .from('dose_logs')
        .select('id, medication_id, scheduled_date, scheduled_time, taken_at, status')
        .eq('owner_id', patientId)
        .gte('scheduled_date', from)
        .lte('scheduled_date', to),
    insertAlerts: (rows) =>
      db
        .from('family_alerts')
        .upsert(rows, { onConflict: 'patient_id,dose_id,kind', ignoreDuplicates: true })
        .select('id'),
  };
}

Deno.serve(async (request) => {
  const secret = Deno.env.get('CRON_SECRET');
  if (!secret || !sameSecret(request.headers.get('x-cron-secret'), secret)) {
    return new Response('Yetkisiz', { status: 401 });
  }
  try {
    const summary = await runFamilyAlertJob(supabaseDb(), new Date());
    return Response.json(summary);
  } catch (error) {
    console.error('aile-bildirimi: görev çalışmadı', error);
    return new Response('Görev çalışmadı', { status: 500 });
  }
});
