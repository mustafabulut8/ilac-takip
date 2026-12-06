-- 1. Teslimat yeniden denemesi (ADR-034): başarısız e-posta sonraki çalışmada en fazla
--    3 kez denenir. Deneme sayısını sunucu görevi (service_role) yazar; aile üyesinin
--    güncelleme izni yalnızca seen_at'tir (değişmedi).
alter table public.alert_deliveries
  add column attempts smallint not null default 1 check (attempts between 1 and 3);

comment on column public.alert_deliveries.attempts is
  'Kaçıncı deneme (1–3). Başarısız e-posta sonraki çalışmada yeniden denenir.';

-- 2. Hata düzeltmesi: uygulama tercihi upsert ile yazar; çakışmada PostgREST gönderilen
--    bütün sütunları (user_id dahil) günceller. Yalnızca email_alerts'e izin verildiği için
--    tercih kaydedilemiyordu ("permission denied", RLS testi). user_id'yi değiştirmek yine
--    mümkün değildir: kural `with check (auth.uid() = user_id)` başka kimliği reddeder.
grant update (user_id) on table public.notification_preferences to authenticated;
