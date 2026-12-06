-- Profilde telefonun saat dilimi (3. parça, tur3-plan D3).
-- Sunucu görevi (kaçırılan doz e-postası) "08:00 dozu" ile hangi anın kastedildiğini
-- hastanın saat dilimine göre hesaplar. Sabit varsayılan YOKTUR: telefon Intl ile okuduğu
-- değeri girişte ve her açılışta yazar, değişirse günceller. Boş olan hasta sunucu görevinde
-- atlanır (yanlış saate göre uyarı gitmesin).

alter table public.profiles add column time_zone text;

comment on column public.profiles.time_zone is
  'Telefonun IANA saat dilimi (Europe/Istanbul); telefon yazar, boşsa sunucu görevi atlar.';

-- Yalnızca Postgres'in tanıdığı IANA adları kabul edilir. CHECK kısıtı başka tabloya
-- bakamadığı için doğrulama tetikleyicide yapılır.
create function public.profiles_check_time_zone()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.time_zone is not null
     and not exists (select 1 from pg_catalog.pg_timezone_names z where z.name = new.time_zone)
  then
    raise exception 'invalid_time_zone' using errcode = '22023';
  end if;
  return new;
end;
$$;

revoke execute on function public.profiles_check_time_zone() from public, anon, authenticated;

create trigger profiles_check_time_zone
  before insert or update of time_zone on public.profiles
  for each row execute function public.profiles_check_time_zone();

-- Sütun düzeyindeki güncelleme izni (ad, rol) genişletilir; kural aynı: yalnızca kendi satırı.
grant update (time_zone) on table public.profiles to authenticated;
