-- Hesap silme (ADR-037). Hata düzeltmesi: yakını için ilaç eklemiş aile üyesinin hesabı
-- silinemiyordu. Kullanıcı silinince `medications.created_by` "on delete set null" ile
-- boşalır; bu güncelleme `medications_before_write` tetikleyicisine "sahip değiştirme"
-- gibi görünüyor ve `owner_change_forbidden` hatasıyla bütün silmeyi geri alıyordu.
--
-- Yeni kural: yalnızca `created_by` boşalıyorsa, başka hiçbir sütun değişmiyorsa ve
-- ekleyenin profili artık yoksa (silinmişse) güncelleme kabul edilir. Bu bir düzenleme
-- değildir: sunucu sürümü ve "telefona ulaştı" bilgisi değişmez, hastanın telefonu ilacı
-- yeniden çekmez. Profil var oldukça kimse `created_by`'ı değiştiremez (kural aynı).
create or replace function public.medications_before_write()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_marking boolean := coalesce(current_setting('app.marking_delivered', true), '') = 'on';
  v_ignored text[] := array['updated_at', 'server_updated_at', 'delivered_at'];
begin
  if new.updated_at > now() + interval '5 minutes' then
    new.updated_at := now();
  end if;

  if tg_op = 'INSERT' then
    new.created_by := coalesce(v_uid, new.created_by);
    new.server_updated_at := now();
    new.delivered_at := case when v_uid = new.owner_id then now() end;
    return new;
  end if;

  if new.created_by is null
    and old.created_by is not null
    and (to_jsonb(new) - 'created_by') = (to_jsonb(old) - 'created_by')
    and not exists (select 1 from public.profiles p where p.id = old.created_by)
  then
    return new;
  end if;

  if new.owner_id <> old.owner_id or new.created_by is distinct from old.created_by then
    raise exception 'owner_change_forbidden' using errcode = '42501';
  end if;

  if v_marking then
    -- Yalnızca teslim bilgisi: telefonun çekme imleci ilerlemesin diye sürüm aynı kalır.
    new.server_updated_at := old.server_updated_at;
    return new;
  end if;

  if new.updated_at < old.updated_at then
    return null;
  end if;

  new.server_updated_at := now();
  if (to_jsonb(new) - v_ignored) is distinct from (to_jsonb(old) - v_ignored) then
    new.delivered_at := case when v_uid = new.owner_id then now() end;
  else
    new.delivered_at := old.delivered_at;
  end if;
  return new;
end;
$$;
