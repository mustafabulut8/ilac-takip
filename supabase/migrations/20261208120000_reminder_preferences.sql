-- Bildirim tercihleri (ADR-045).
-- 1. İlaç başına hatırlatma: genel ayar, sessiz ya da yok. Telefonla eşitlenir; aile
--    panelinde hatırlatması kapalı ilaçlar yazar. Aile bu sütunu değiştiremez (aşağıdaki
--    tetikleyici); hastanın telefonundaki uyarı yalnızca hastanın kararıdır.
-- 2. Telefonun genel uyarı ayarı (`device_status.reminder_mode`): sesli, normal ses,
--    sessiz ya da kapalı. Aile paneli "kapalı"da uyarı gösterir. Eski uygulama yazmaz: null.
-- Kaçırılan doz bildirimi (aile-bildirimi) bu ayarlardan etkilenmez.

-- 1. İlaç başına hatırlatma.
alter table public.medications
  add column reminder text not null default 'general'
  constraint medications_reminder_check check (reminder in ('general', 'silent', 'off'));

comment on column public.medications.reminder is
  'İlaç başına hatırlatma (ADR-045): general (genel ayar), silent (sessiz), off (yok).';

-- Aile üyesi ilacı ekleyip düzenleyebilir (ADR-025) ama hatırlatma ayarını değiştiremez:
-- eklerken "general", düzenlerken eski değer kalır. medications_before_write'tan sonra
-- çalışır (tetikleyiciler ada göre sırayla).
create function public.medications_keep_reminder()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select auth.uid()) is distinct from new.owner_id then
    if tg_op = 'INSERT' then
      new.reminder := 'general';
    else
      new.reminder := old.reminder;
    end if;
  end if;
  return new;
end;
$$;

create trigger medications_keep_reminder
  before insert or update on public.medications
  for each row execute function public.medications_keep_reminder();

revoke execute on function public.medications_keep_reminder() from public, anon, authenticated;

-- 2. Telefonun genel uyarı ayarı.
alter table public.device_status
  add column reminder_mode text
  constraint device_status_reminder_mode_check
  check (reminder_mode in ('voice', 'sound', 'silent', 'off'));

comment on column public.device_status.reminder_mode is
  'Telefondaki genel uyarı (ADR-045): voice, sound, silent, off. Eski uygulamada null.';
