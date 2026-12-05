-- Aileye bildirilen doz olayları (3. parça, tur3-plan D; kararlar.md ADR-033).
-- Olayları sunucu görevi (Edge Function `aile-bildirimi`) uygulamanın kurallarıyla bulur
-- (DoseAlertDetector) ve buraya yazar. Aynı doz ve olay için tek satır: görev her 5 dakikada
-- çalışsa da aile bir kez haber alır. Kanallara dağıtım (panel, e-posta) E bölümündedir.

create table public.family_alerts (
  id uuid primary key default gen_random_uuid(),
  patient_id uuid not null references public.profiles (id) on delete cascade,
  -- dose_logs.id ile aynı biçim: <ilaç>_<YYYY-MM-DD>_<HH:mm>
  dose_id text not null check (char_length(dose_id) between 1 and 200),
  medication_id text not null,
  -- Bildirim anındaki ad; ilaç sonra silinse veya adı değişse de uyarı okunur kalır.
  medication_name text not null check (char_length(medication_name) between 1 and 200),
  kind text not null check (kind in ('missed', 'very_early', 'late_over_2h')),
  scheduled_at timestamptz not null,
  taken_at timestamptz,
  created_at timestamptz not null default now(),
  constraint family_alerts_once unique (patient_id, dose_id, kind),
  -- Kaçırılan dozun onay anı yoktur; erken veya geç alınanın vardır.
  constraint family_alerts_taken_at_matches check ((kind = 'missed') = (taken_at is null))
);

comment on table public.family_alerts is
  'Aileye bildirilen doz olayları (kaçırıldı, çok erken, 2 saatten fazla geç). Yalnızca sunucu görevi yazar.';

create index family_alerts_patient_created_idx
  on public.family_alerts (patient_id, created_at desc);

-- Okuma: yalnızca hastaya bağlı aile üyesi. Ekleme, değiştirme ve silme kuralı yok:
-- yalnızca service_role (sunucu görevi) yazar; RLS'yi o aşar.
alter table public.family_alerts enable row level security;

create policy "Aile bağlı kişinin uyarılarını okur"
  on public.family_alerts for select
  to authenticated
  using ((select private.is_caregiver_of(patient_id)));

revoke all on table public.family_alerts from anon, authenticated;
grant select on table public.family_alerts to authenticated;

-- Sunucu görevinin bakacağı hastalar: sağlık verisi rızası geçerli, saat dilimi bilinen ve
-- en az bir aile üyesine bağlı olanlar. `since` = max(ilk bağlantı anı, şimdi − 6 saat):
-- görev ilk açıldığında veya uzun kesintiden sonra eski dozlar için uyarı yağmaz.
-- Saat dilimi boş olan hasta atlanır (yanlış saate göre uyarı vermektense hiç vermemek).
create function public.family_alert_patients()
returns table (patient_id uuid, time_zone text, since timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id,
         p.time_zone,
         greatest(min(l.created_at), now() - interval '6 hours')
  from public.profiles p
  join public.care_links l on l.patient_id = p.id
  where p.time_zone is not null
    and private.has_health_consent(p.id)
  group by p.id, p.time_zone;
$$;

-- Yalnızca sunucu görevi (service_role) çağırır; uygulama ve oturumsuz kullanıcı çağıramaz.
revoke execute on function public.family_alert_patients() from public, anon, authenticated;
grant execute on function public.family_alert_patients() to service_role;
