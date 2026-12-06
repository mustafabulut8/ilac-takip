-- Tahliller (5. parça; ADR-041, ADR-042). Uygulama tahlil değerlerini okumaz ve
-- yorumlamaz (ADR-028): sunucuda yalnızca kullanıcının yazdığı başlık, tür, tarih,
-- yer, not ve dosyaların yolları tutulur; değer alanı yoktur.
--
-- İlaçlarla aynı kalıp (ADR-022): kimliği telefon üretir, son yazan kazanır
-- (`updated_at`), çekme sunucu saatiyle (`server_updated_at`), silme `deleted_at` ile.
-- Bir tahlilin sayfaları ayrı tablo yerine `files` dizisindedir: tahlil ve sayfa sırası
-- tek satırda, tek yazmayla değişir.

create table public.lab_results (
  id text primary key check (char_length(id) between 1 and 64),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  created_by uuid references public.profiles (id) on delete set null,

  title text not null check (char_length(btrim(title)) between 1 and 80),
  kind text not null check (kind in ('kan', 'idrar', 'goruntuleme', 'diger')),
  taken_on date not null,
  place text not null default '' check (char_length(place) <= 80),
  note text not null default '' check (char_length(note) <= 500),
  -- [{ id, kind: image|pdf, path, thumb_path, size_bytes, display_name }];
  -- ayrıntısı tetikleyicide denetlenir. Silinmiş tahlilde boştur.
  files jsonb not null default '[]' check (
    jsonb_typeof(files) = 'array' and jsonb_array_length(files) <= 10
  ),

  created_at timestamptz not null,
  updated_at timestamptz not null,
  server_updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

comment on table public.lab_results is
  'Tahliller (ADR-041). Değer tutulmaz (ADR-028); yumuşak silinir (deleted_at).';

create index lab_results_owner_active_idx
  on public.lab_results (owner_id) where deleted_at is null;
create index lab_results_owner_sync_idx
  on public.lab_results (owner_id, server_updated_at);

-- Sayfalar: 1-10 dosya, her biri 1 bayt-10 MB, yol sahibin ve bu tahlilin klasöründe.
create function private.lab_files_valid(files jsonb, owner_id uuid, lab_id text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select jsonb_array_length(files) between 1 and 10
     and not exists (
       select 1
       from jsonb_array_elements(files) f
       where jsonb_typeof(f) <> 'object'
          or coalesce(f ->> 'kind', '') not in ('image', 'pdf')
          or char_length(coalesce(f ->> 'id', '')) not between 1 and 64
          or coalesce(f ->> 'size_bytes', '') !~ '^[0-9]{1,9}$'
          or (f ->> 'size_bytes')::bigint not between 1 and 10485760
          or coalesce(f ->> 'path', '') not like owner_id::text || '/' || lab_id || '/%'
          or (f ->> 'thumb_path' is not null
              and f ->> 'thumb_path' not like owner_id::text || '/' || lab_id || '/%')
          or char_length(coalesce(f ->> 'display_name', '')) > 200
     );
$$;

-- Yazma kuralları tek tetikleyicide (ilaçlardaki gibi):
-- - ekleyeni istemci değil sunucu yazar; sahip ve ekleyen değiştirilemez;
-- - gelecekten gelen saat sunucu saatine indirilir; eski değişiklik yeniyi ezmez;
-- - tahlil tarihi bugünden sonra olamaz (saat dilimi payı: 1 gün);
-- - silinince başlık, yer, not ve dosyalar sunucuda tutulmaz; silinen geri gelmez;
-- - kişi başına en fazla 200 tahlil ve 100 MB (ADR-042).
create function public.lab_results_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_count integer;
  v_bytes bigint;
begin
  if new.updated_at > now() + interval '5 minutes' then
    new.updated_at := now();
  end if;

  if tg_op = 'INSERT' then
    new.created_by := coalesce(v_uid, new.created_by);
  else
    if new.owner_id <> old.owner_id or new.created_by is distinct from old.created_by then
      raise exception 'owner_change_forbidden' using errcode = '42501';
    end if;
    if new.updated_at < old.updated_at then
      return null;
    end if;
    if old.deleted_at is not null then
      new.deleted_at := old.deleted_at;
    end if;
  end if;

  new.server_updated_at := now();

  if new.deleted_at is not null then
    new.title := '-';
    new.place := '';
    new.note := '';
    new.files := '[]';
    return new;
  end if;

  if new.taken_on > (now() at time zone 'utc')::date + 1 then
    raise exception 'lab_date_in_future' using errcode = '23514';
  end if;
  if not private.lab_files_valid(new.files, new.owner_id, new.id) then
    raise exception 'lab_files_invalid' using errcode = '23514';
  end if;

  -- Sahibin satırları RLS'den bağımsız sayılsın diye security definer yardımcı.
  select l.labs, l.bytes into v_count, v_bytes
    from private.lab_usage(new.owner_id, new.id) l;
  if tg_op = 'INSERT' and v_count >= 200 then
    raise exception 'lab_too_many' using errcode = '23514';
  end if;
  if v_bytes + (
       select coalesce(sum((f ->> 'size_bytes')::bigint), 0)
       from jsonb_array_elements(new.files) f
     ) > 104857600 then
    raise exception 'lab_quota' using errcode = '23514';
  end if;
  return new;
end;
$$;

-- Kişinin bu tahlil dışındaki silinmemiş tahlil sayısı ve dosya boyutu toplamı.
create function private.lab_usage(owner uuid, except_id text)
returns table (labs integer, bytes bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer,
         coalesce(sum((
           select coalesce(sum((f ->> 'size_bytes')::bigint), 0)
           from jsonb_array_elements(r.files) f
         )), 0)::bigint
  from public.lab_results r
  where r.owner_id = owner and r.id <> except_id and r.deleted_at is null;
$$;

create trigger lab_results_before_write
  before insert or update on public.lab_results
  for each row execute function public.lab_results_before_write();

alter table public.lab_results enable row level security;

create policy "Sahip ve bağlı aile tahlilleri okur"
  on public.lab_results for select
  to authenticated
  using (
    (select auth.uid()) = owner_id
    or (select private.is_caregiver_of(owner_id))
  );

-- Yazmak için tahlilin sahibinin geçerli sağlık verisi rızası olmalı (ADR-021).
create policy "Sahip ve bağlı aile tahlil ekler"
  on public.lab_results for insert
  to authenticated
  with check (
    ((select auth.uid()) = owner_id or (select private.is_caregiver_of(owner_id)))
    and (select private.has_health_consent(owner_id))
  );

-- Sahip her tahlili; aile yalnızca kendi eklediğini değiştirir ve siler (4. karar).
create policy "Sahip ve ekleyen aile tahlili değiştirir ve yumuşak siler"
  on public.lab_results for update
  to authenticated
  using (
    (select auth.uid()) = owner_id
    or ((select private.is_caregiver_of(owner_id)) and created_by = (select auth.uid()))
  )
  with check (
    ((select auth.uid()) = owner_id
      or ((select private.is_caregiver_of(owner_id)) and created_by = (select auth.uid())))
    and (select private.has_health_consent(owner_id))
  );

-- Gerçek silme kuralı yok: silme deleted_at ile yapılır; satırı yalnızca hesap
-- silinmesi (cascade) ve rızanın geri alınması kaldırır.
revoke all on table public.lab_results from anon, authenticated;
grant select, insert, update on table public.lab_results to authenticated;

-- Dosyalar -------------------------------------------------------------------------
-- Özel kova; imzalı adresle gösterilir. Yol '{sahip}/{tahlil}/{dosya}.jpg|pdf' ve
-- küçük resim '{sahip}/{tahlil}/{dosya}-k.jpg'. Uygulama fotoğrafı 2048 piksele küçültüp
-- JPEG %75 ile sıkıştırır (ADR-042).

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('lab-files', 'lab-files', false, 10485760, array['image/jpeg', 'application/pdf']);

-- Aile, hastanın klasöründe yalnızca kendi eklediği (ya da henüz satırı yazılmamış:
-- önce dosya, sonra satır) tahlilin dosyalarına dokunabilir. Sahip hepsine.
create function private.can_change_lab_folder(owner_folder text, lab_folder text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.can_access_photo_folder(owner_folder)
     and (
       owner_folder = (select auth.uid())::text
       or not exists (
         select 1
         from public.lab_results r
         where r.id = lab_folder
           and r.owner_id::text = owner_folder
           and r.created_by is distinct from (select auth.uid())
       )
     );
$$;

revoke execute on function private.can_change_lab_folder(text, text) from public, anon;
revoke execute on function private.lab_usage(uuid, text) from public, anon;
revoke execute on function private.lab_files_valid(jsonb, uuid, text) from public, anon;
grant execute on function private.can_change_lab_folder(text, text) to authenticated;
grant execute on function private.lab_usage(uuid, text) to authenticated;
grant execute on function private.lab_files_valid(jsonb, uuid, text) to authenticated;

create policy "Sahip ve bağlı aile tahlil dosyasını görür"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'lab-files'
    and (select private.can_access_photo_folder((storage.foldername(name))[1]))
  );

create policy "Sahip ve ekleyen aile tahlil dosyası yükler"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'lab-files'
    and (select private.can_write_photo_folder((storage.foldername(name))[1]))
    and (select private.can_change_lab_folder(
      (storage.foldername(name))[1], (storage.foldername(name))[2]))
  );

create policy "Sahip ve ekleyen aile tahlil dosyasını değiştirir"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'lab-files'
    and (select private.can_change_lab_folder(
      (storage.foldername(name))[1], (storage.foldername(name))[2]))
  )
  with check (
    bucket_id = 'lab-files'
    and (select private.can_write_photo_folder((storage.foldername(name))[1]))
    and (select private.can_change_lab_folder(
      (storage.foldername(name))[1], (storage.foldername(name))[2]))
  );

-- Silmede rıza aranmaz: rıza geri alınırken kişi dosyalarını silebilmeli.
create policy "Sahip ve ekleyen aile tahlil dosyasını siler"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'lab-files'
    and (select private.can_change_lab_folder(
      (storage.foldername(name))[1], (storage.foldername(name))[2]))
  );

-- Rızanın geri alınması tahlilleri de siler (ADR-021). Dosyaları uygulama bu
-- fonksiyondan önce Storage API ile siler (9. adım). Gövde öncekinin aynısıdır;
-- yalnızca lab_results satırı eklendi.
create or replace function public.withdraw_health_consent()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_version text;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;

  select e.text_version into v_version
    from public.health_consent_events e
   where e.user_id = v_uid
   order by e.created_at desc, e.id desc
   limit 1;

  delete from public.lab_results r where r.owner_id = v_uid;
  delete from public.dose_logs d where d.owner_id = v_uid;
  delete from public.medications m where m.owner_id = v_uid;
  delete from public.device_status s where s.owner_id = v_uid;
  delete from public.invite_codes c where c.owner_id = v_uid;
  delete from public.care_links l where l.patient_id = v_uid;

  insert into public.health_consent_events (user_id, action, text_version)
  values (v_uid, 'withdrawn', coalesce(v_version, '-'));
end;
$$;
