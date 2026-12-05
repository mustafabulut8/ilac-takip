// Edge Function `aile-bildirimi` (tur3-plan D1, ADR-033). pg_cron 5 dakikada bir çağırır.
// JWT doğrulaması kapalıdır (verify_jwt = false); çağrı `x-cron-secret` başlığıyla doğrulanır.
// Gizli değer fonksiyonun secrets'ında (CRON_SECRET) ve Vault'ta durur; kodda yoktur.
// Veritabanına service_role ile bağlanır; bu anahtar yalnızca Edge Function ortamındadır.
import { createClient } from 'npm:@supabase/supabase-js@2';

import {
  AlertDispatcher,
  EmailChannel,
  PanelChannel,
  type AlertChannel,
} from '../_shared/kurallar/domain/server-rules.ts';
import { runFamilyAlertJob, type AlertJobDb } from './job.ts';
import { ResendEmailSender } from './resend.ts';

const ALERT_COLUMNS =
  'id, patient_id, dose_id, medication_id, medication_name, kind, scheduled_at, taken_at';

/** Alan adı doğrulanana kadar Resend'in deneme göndereni (tur3-plan F). */
const DEFAULT_FROM = 'İlaç Takip <onboarding@resend.dev>';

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
        .select(ALERT_COLUMNS),
    recentAlerts: (patientId, since) =>
      db
        .from('family_alerts')
        .select(ALERT_COLUMNS)
        .eq('patient_id', patientId)
        .gte('created_at', since),
    deliveriesOf: (alertIds) =>
      db
        .from('alert_deliveries')
        .select('alert_id, caregiver_id, channel, error, attempts')
        .in('alert_id', alertIds),
    recipients: (patientId) => db.rpc('family_alert_recipients', { p_patient: patientId }),
    // Yeniden denemede aynı satır güncellenir (hata, deneme sayısı, gönderim anı).
    saveDeliveries: (rows) =>
      db.from('alert_deliveries').upsert(
        rows.map((row) => ({ ...row, sent_at: new Date().toISOString() })),
        { onConflict: 'alert_id,caregiver_id,channel' },
      ),
  };
}

/** Panel her zaman; e-posta yalnızca Resend anahtarı tanımlıysa (anahtar yoksa panel çalışır). */
function dispatcher() {
  const channels: AlertChannel[] = [new PanelChannel()];
  const apiKey = Deno.env.get('RESEND_API_KEY');
  if (apiKey) {
    const from = Deno.env.get('ALERT_FROM') ?? DEFAULT_FROM;
    channels.push(new EmailChannel(new ResendEmailSender(apiKey, from)));
  } else {
    console.warn('aile-bildirimi: RESEND_API_KEY yok; yalnızca panel kanalı.');
  }
  return new AlertDispatcher(channels);
}

Deno.serve(async (request) => {
  const secret = Deno.env.get('CRON_SECRET');
  if (!secret || !sameSecret(request.headers.get('x-cron-secret'), secret)) {
    return new Response('Yetkisiz', { status: 401 });
  }
  try {
    const summary = await runFamilyAlertJob(supabaseDb(), dispatcher(), new Date());
    return Response.json(summary);
  } catch (error) {
    console.error('aile-bildirimi: görev çalışmadı', error);
    return new Response('Görev çalışmadı', { status: 500 });
  }
});
