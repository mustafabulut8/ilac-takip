-- Atlanan doz uyarısı (ADR-040): hasta bir dozu atlayınca aile panelindeki "Son uyarılar"da
-- gri, bilgi niteliğinde bir kart çıkar. Olayı yine yalnızca sunucu görevi yazar; e-posta
-- kanalı bu türü atlar (kural uygulamada, EmailChannel). "Gördüm" mevcut seen_at ile çalışır.

-- 1. Yeni olay türü.
alter table public.family_alerts drop constraint family_alerts_kind_check;
alter table public.family_alerts
  add constraint family_alerts_kind_check
  check (kind in ('missed', 'very_early', 'late_over_2h', 'skipped'));

-- 2. Atlanan dozun da onay anı yoktur (kaçırılan gibi); alınmış dozun vardır.
alter table public.family_alerts drop constraint family_alerts_taken_at_matches;
alter table public.family_alerts
  add constraint family_alerts_taken_at_matches
  check ((kind in ('missed', 'skipped')) = (taken_at is null));

comment on table public.family_alerts is
  'Aileye bildirilen doz olayları (kaçırıldı, çok erken, 2 saatten fazla geç, atlandı). Yalnızca sunucu görevi yazar.';
