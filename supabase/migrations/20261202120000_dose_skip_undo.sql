-- "Bu dozu atla" ve "Geri al" (3. parça; kararlar.md ADR-030, ADR-032).
-- dose_logs.status 'skipped' değerini zaten kabul ediyor; burada yalnızca onu yazan ve
-- kaydı geri alan iki fonksiyon eklenir. İkisi de security invoker: dose_logs ve
-- medications üzerindeki RLS kuralları (sahip + geçerli rıza) aynen geçerlidir.

-- Dozu "atlandı" olarak kaydeder; stok değişmez, taken_at boştur (dose_logs_taken_at_matches).
-- Aynı doz zaten kayıtlıysa (alındı veya atlandı) hiçbir şey yapmaz ve false döner.
create function public.skip_dose(
  p_id text,
  p_medication_id text,
  p_scheduled_date date,
  p_scheduled_time text
)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_inserted integer;
begin
  insert into public.dose_logs
    (id, owner_id, medication_id, scheduled_date, scheduled_time, status, taken_at)
  values
    (p_id, (select auth.uid()), p_medication_id, p_scheduled_date, p_scheduled_time,
     'skipped', null)
  on conflict (id) do nothing;
  get diagnostics v_inserted = row_count;
  return v_inserted = 1;
end;
$$;

-- "Geri al": kişinin kendi doz kaydını siler. Silinen kayıt "alındı" ise ilacın stoğu
-- p_amount kadar geri eklenir (en fazla 999). Stok satır ezilerek değil sunucuda
-- `stock + amount` ile artar; aile aynı anda başka alanı değiştirse de kaybolmaz.
-- Kayıt yoksa (istek ikinci kez geldi) stok değişmez ve false döner.
-- Sayılamayan formlarda ve atlanan dozda uygulama p_amount = 0 gönderir.
-- Silme, dose_logs'taki "Sahip doz kaydını siler" kuralıyla yapılır (yalnızca kendi satırı).
-- Stok güncellemesi record_dose ile aynı yoldan geçer: updated_at değişmediği için
-- medications_before_write onu eski sürüm sanıp atlamaz; güncellemeyi sahip yaptığı için
-- delivered_at boşalmaz (ailede "Henüz telefona ulaşmadı" çıkmaz). İkisi RLS testinde.
create function public.undo_dose(p_id text, p_amount numeric)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_status text;
  v_medication_id text;
begin
  if p_amount < 0 then
    raise exception 'invalid_amount' using errcode = '22023';
  end if;

  delete from public.dose_logs d
   where d.id = p_id
     and d.owner_id = (select auth.uid())
  returning d.status, d.medication_id into v_status, v_medication_id;

  if v_medication_id is null then
    return false;
  end if;

  if v_status = 'taken' and p_amount > 0 then
    update public.medications m
       set stock = least(m.stock + p_amount, 999)
     where m.id = v_medication_id;
  end if;
  return true;
end;
$$;

revoke execute on function public.skip_dose(text, text, date, text) from public, anon;
revoke execute on function public.undo_dose(text, numeric) from public, anon;
grant execute on function public.skip_dose(text, text, date, text) to authenticated;
grant execute on function public.undo_dose(text, numeric) to authenticated;
