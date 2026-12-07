-- Tahliller, elle denemeden sonra (7 Aralık; ADR-041 güncellemesi):
-- 1. Değişiklikler Realtime ile gelir: aile bir tahlili silince hastanın telefonundan,
--    hasta silince aile listesinden hemen kalkar.
-- 2. Aile, bağlı olduğu kişinin bütün tahlillerini (kişinin kendi eklediği dahil)
--    değiştirip silebilir. Yazmak için yine kişinin rızası gerekir; silmede rıza
--    aranmaz (dosyalar). İnternet şartı uygulamadadır.
-- 3. Bir tahlilin birden çok türü olabilir (kan + idrar): `kind text` → `kinds text[]`.
--    Var olan kayıtlar tek öğeli diziye taşınır.

-- 1. Realtime -----------------------------------------------------------------------
alter publication supabase_realtime add table public.lab_results;

-- 2. Aile bütün tahlilleri değiştirir ve siler ---------------------------------------
drop policy "Sahip ve ekleyen aile tahlili değiştirir ve yumuşak siler"
  on public.lab_results;

create policy "Sahip ve bağlı aile tahlili değiştirir ve yumuşak siler"
  on public.lab_results for update
  to authenticated
  using (
    (select auth.uid()) = owner_id
    or (select private.is_caregiver_of(owner_id))
  )
  with check (
    ((select auth.uid()) = owner_id or (select private.is_caregiver_of(owner_id)))
    and (select private.has_health_consent(owner_id))
  );

-- Dosyalar (lab-files kovası): aile tahlili silebildiğine göre dosyalarını da silebilmeli,
-- güncellemede yükleyebilmeli; yoksa satır silinir, dosyalar kovada kalır. Kovanın üç
-- politikası da bu fonksiyona bağlıdır:
--   "Sahip ve ekleyen aile tahlil dosyası yükler"      (insert; ayrıca rıza şartı)
--   "Sahip ve ekleyen aile tahlil dosyasını değiştirir" (update; ayrıca rıza şartı)
--   "Sahip ve ekleyen aile tahlil dosyasını siler"      (delete; rıza aranmaz)
-- Fonksiyon artık yalnızca bağlılığa bakar (sahip ya da bağlı aile). İmza ve politikalar
-- aynı kalır; `lab_folder` kullanılmaz.
create or replace function private.can_change_lab_folder(owner_folder text, lab_folder text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.can_access_photo_folder(owner_folder);
$$;

-- 3. Birden çok tür ----------------------------------------------------------------
-- Kısıt: dizi boş olamaz, yalnızca izinli türler, tekrar eden tür yok. Check kısıtında
-- alt sorgu yazılamadığı için tekrar denetimi değişmez (immutable) bir yardımcıda.
create function private.lab_kinds_valid(kinds text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select kinds is not null
     and cardinality(kinds) between 1 and 4
     and kinds <@ array['kan', 'idrar', 'goruntuleme', 'diger']::text[]
     and cardinality(kinds) = (select count(distinct k) from unnest(kinds) k);
$$;

revoke execute on function private.lab_kinds_valid(text[]) from public, anon;
grant execute on function private.lab_kinds_valid(text[]) to authenticated;

alter table public.lab_results add column kinds text[];

update public.lab_results set kinds = array[kind];

alter table public.lab_results
  alter column kinds set not null,
  add constraint lab_results_kinds_check check (private.lab_kinds_valid(kinds));

alter table public.lab_results drop column kind;

-- Türler hep aynı sırada saklanır (kan, idrar, goruntuleme, diger); böylece aynı seçim
-- iki telefonda farklı yazılmaz. Tetikleyici yalnızca sıralar: tekrar ve bilinmeyen tür
-- ayıklanmaz, kısıt yazmayı reddeder.
create function public.lab_results_sort_kinds()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.kinds := array(
    select u.k
    from unnest(new.kinds) with ordinality as u (k, i)
    order by array_position(array['kan', 'idrar', 'goruntuleme', 'diger'], u.k) nulls last, u.i
  );
  return new;
end;
$$;

create trigger lab_results_sort_kinds
  before insert or update of kinds on public.lab_results
  for each row execute function public.lab_results_sort_kinds();
