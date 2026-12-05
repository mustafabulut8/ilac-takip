-- Sunucu görevini 5 dakikada bir çalıştıran zamanlayıcı (tur3-plan D1, ADR-033).
-- pg_cron, pg_net ile Edge Function `aile-bildirimi`'ni çağırır. Fonksiyonun adresi ve
-- çağrıyı doğrulayan gizli değer Supabase Vault'ta durur (`aile_bildirimi_url`,
-- `aile_bildirimi_secret`); bu dosyada ve kodda yoktur. Vault'a migration dışında bir kez
-- yazılır (docs/kurulum: sunucu görevi). Değerler yoksa çağrı yapılmaz.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Vault'tan okuyup çağıran yardımcı; yalnızca zamanlayıcı (postgres) çalıştırır.
create function private.call_family_alert_job()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  select decrypted_secret into v_url
    from vault.decrypted_secrets where name = 'aile_bildirimi_url';
  select decrypted_secret into v_secret
    from vault.decrypted_secrets where name = 'aile_bildirimi_secret';
  if v_url is null or v_secret is null then
    raise warning 'aile-bildirimi: Vault değerleri eksik, görev atlandı.';
    return;
  end if;
  perform net.http_post(
    url := v_url,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', v_secret),
    body := '{}'::jsonb,
    timeout_milliseconds := 30000
  );
end;
$$;

revoke execute on function private.call_family_alert_job() from public, anon, authenticated;

select cron.schedule(
  'aile-bildirimi',
  '*/5 * * * *',
  $$select private.call_family_alert_job();$$
);
