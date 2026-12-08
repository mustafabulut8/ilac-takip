-- Bildirim tercihleri (ADR-045).
-- 1. İlaç başına hatırlatma: genel ayar, sessiz ya da yok. Telefonla eşitlenir; aile
--    panelinde hatırlatması kapalı ilaçlar yazar. Hasta da aile de değiştirebilir.
-- 2. Telefonun genel uyarı ayarı (`device_status.reminder_mode`): sesli, normal ses,
--    sessiz ya da kapalı. Aile paneli "kapalı"da uyarı gösterir. Eski uygulama yazmaz: null.
-- Kaçırılan doz bildirimi (aile-bildirimi) bu ayarlardan etkilenmez.

-- 1. İlaç başına hatırlatma.
alter table public.medications
  add column reminder text not null default 'general'
  constraint medications_reminder_check check (reminder in ('general', 'silent', 'off'));

comment on column public.medications.reminder is
  'İlaç başına hatırlatma (ADR-045): general (genel ayar), silent (sessiz), off (yok).';

-- Aile üyesi bağlı olduğu kişinin ilaçlarını ekleyip düzenleyebildiği gibi (ADR-025) bu
-- ayarı da değiştirebilir; mevcut "medications" RLS politikaları yeterlidir, ek kural yok.

-- 2. Telefonun genel uyarı ayarı.
alter table public.device_status
  add column reminder_mode text
  constraint device_status_reminder_mode_check
  check (reminder_mode in ('voice', 'sound', 'silent', 'off'));

comment on column public.device_status.reminder_mode is
  'Telefondaki genel uyarı (ADR-045): voice, sound, silent, off. Eski uygulamada null.';
