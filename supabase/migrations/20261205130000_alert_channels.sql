-- Aile uyarısının kanallara dağıtımı ve aile üyesinin e-posta tercihi (3. parça E–F;
-- kararlar.md ADR-034). Olayları `family_alerts` tutar (ADR-033); burada her aile üyesine
-- hangi kanaldan gittiği (panel, e-posta) ve e-posta tercihi tutulur.

-- 1. Teslimatlar: her uyarı × aile üyesi × kanal için bir satır. Panel satırı Aile
--    Paneli'ndeki "Son uyarılar"dır; "Gördüm" seen_at'i doldurur. E-posta hatası
--    (ör. Resend'in deneme hesabında başka adrese gönderememesi) `error`'a yazılır.
create table public.alert_deliveries (
  id uuid primary key default gen_random_uuid(),
  alert_id uuid not null references public.family_alerts (id) on delete cascade,
  caregiver_id uuid not null references public.profiles (id) on delete cascade,
  channel text not null check (channel in ('panel', 'email')),
  sent_at timestamptz not null default now(),
  error text check (error is null or char_length(error) <= 500),
  seen_at timestamptz,
  constraint alert_deliveries_once unique (alert_id, caregiver_id, channel)
);

comment on table public.alert_deliveries is
  'Aile uyarısının bir aile üyesine hangi kanaldan gittiği; panel satırı "Son uyarılar"dır.';

create index alert_deliveries_caregiver_sent_idx
  on public.alert_deliveries (caregiver_id, sent_at desc);

alter table public.alert_deliveries enable row level security;

-- Aile üyesi yalnızca kendi teslimatlarını okur ve yalnızca "Gördüm"ü (seen_at) değiştirir.
-- Ekleme ve silme kuralı yok: yalnızca sunucu görevi (service_role) yazar.
create policy "Aile üyesi kendi uyarı teslimatlarını okur"
  on public.alert_deliveries for select
  to authenticated
  using ((select auth.uid()) = caregiver_id);

create policy "Aile üyesi uyarıyı gördü olarak işaretler"
  on public.alert_deliveries for update
  to authenticated
  using ((select auth.uid()) = caregiver_id)
  with check ((select auth.uid()) = caregiver_id);

revoke all on table public.alert_deliveries from anon, authenticated;
grant select on table public.alert_deliveries to authenticated;
grant update (seen_at) on table public.alert_deliveries to authenticated;

-- Panel yeni uyarıyı uygulama açıkken hemen görsün (RLS Realtime'da da geçerli).
alter publication supabase_realtime add table public.alert_deliveries;

-- 2. Bildirim tercihi: satır yoksa e-posta açık sayılır (onaylanan karar 1).
create table public.notification_preferences (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  email_alerts boolean not null default true
);

comment on table public.notification_preferences is
  'Aile üyesinin uyarı tercihi; satır yoksa e-posta açık.';

alter table public.notification_preferences enable row level security;

create policy "Kişi kendi bildirim tercihini okur"
  on public.notification_preferences for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Kişi kendi bildirim tercihini ekler"
  on public.notification_preferences for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Kişi kendi bildirim tercihini değiştirir"
  on public.notification_preferences for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on table public.notification_preferences from anon, authenticated;
grant select, insert (user_id, email_alerts), update (email_alerts)
  on table public.notification_preferences to authenticated;

-- 3. Sunucu görevinin hasta listesi: e-posta metni için ad ve telefonun son bağlantısı
--    da döner. Dönüş tipi değiştiği için fonksiyon yeniden oluşturulur.
drop function public.family_alert_patients();

create function public.family_alert_patients()
returns table (
  patient_id uuid,
  name text,
  time_zone text,
  since timestamptz,
  last_synced_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id,
         p.ad,
         p.time_zone,
         greatest(min(l.created_at), now() - interval '6 hours'),
         d.last_synced_at
  from public.profiles p
  join public.care_links l on l.patient_id = p.id
  left join public.device_status d on d.owner_id = p.id
  where p.time_zone is not null
    and private.has_health_consent(p.id)
  group by p.id, p.ad, p.time_zone, d.last_synced_at;
$$;

revoke execute on function public.family_alert_patients() from public, anon, authenticated;
grant execute on function public.family_alert_patients() to service_role;

-- 4. Bir hastanın uyarı alacak aile üyeleri: e-posta adresi (auth.users), tercih (satır
--    yoksa açık), bağlantı anı (bağlantıdan önceki dozlar o kişiye gitmez) ve son 24
--    saatte başarıyla giden e-posta sayısı (günde en fazla 20).
create function public.family_alert_recipients(p_patient uuid)
returns table (
  caregiver_id uuid,
  email text,
  email_alerts boolean,
  linked_at timestamptz,
  emails_today integer
)
language sql
stable
security definer
set search_path = ''
as $$
  select l.caregiver_id,
         u.email::text,
         coalesce(n.email_alerts, true),
         l.created_at,
         (
           select count(*)::integer
           from public.alert_deliveries d
           where d.caregiver_id = l.caregiver_id
             and d.channel = 'email'
             and d.error is null
             and d.sent_at > now() - interval '24 hours'
         )
  from public.care_links l
  join auth.users u on u.id = l.caregiver_id
  left join public.notification_preferences n on n.user_id = l.caregiver_id
  where l.patient_id = p_patient;
$$;

revoke execute on function public.family_alert_recipients(uuid) from public, anon, authenticated;
grant execute on function public.family_alert_recipients(uuid) to service_role;
