# 6. Bileşen ve dağıtım diyagramı

Diyagram, uygulamanın katmanlarını ve hangi bileşenin nerede çalıştığını gösteriyor. Telefondaki uygulamada katmanlar yukarıdan aşağıya: ekranlar, kancalar, durum, servisler ve saf alan (model, doğrulama, utils). Ekranlar servislere yalnızca kancalar üzerinden ulaşıyor; bu kuralı `dependency-cruiser` denetliyor (ADR-020). Platforma ve sunucuya bağlı kod yalnızca adaptörlerde. Veri önce telefonda AsyncStorage'a hesaba özel anahtarlarla yazılıyor (ADR-027), bildirimler telefonun kendi yerel bildirimleriyle kuruluyor (ADR-001). Supabase, AB – İrlanda (eu-west-1) bölgesinde (ADR-016): Auth, satır güvenlikli (RLS) PostgreSQL, fotoğraf deposu ve Realtime. Uygulama yalnızca herkese açık anahtarı biliyor; erişimi RLS sınırlıyor. 3. parçada iki Edge Function eklendi. `aile-bildirimi`'yi pg_cron 5 dakikada bir çağırıyor (sır Vault'ta); kaçırılan, çok erken ve 2 saatten fazla geç dozları bulup `alert_deliveries` (panel, Realtime) ve Resend (e-posta) üzerinden aileye iletiyor (ADR-033, ADR-034). `hesabi-sil` taze oturumla çağrılıyor; önce fotoğrafları ve tahlil dosyalarını, sonra kullanıcıyı siliyor (ADR-037, ADR-042). 5. parçada tahlil dosyaları telefonda `labs/` klasöründe, rıza varsa özel `lab-files` kovasında duruyor; aile telefonuna inen dosyalar yalnızca geçici önbellekte (`Paths.cache/labs/`) tutuluyor (ADR-041, ADR-043). service_role ve Resend anahtarları yalnızca fonksiyonların ortamında. PDF raporu telefonda üretilip paylaşılıyor (`expo-print`, `expo-sharing`, ADR-035). Kesik çizgili bileşenler planlanan: talimat analizi ve Claude API; Claude API anahtarı da uygulamaya hiç girmeyecek.

Çıktı: [`cikti/06-bilesen-dagitim.svg`](cikti/06-bilesen-dagitim.svg), [`cikti/06-bilesen-dagitim.png`](cikti/06-bilesen-dagitim.png)

```mermaid
flowchart TB
  subgraph yasliTel["«cihaz» Yaşlının / standart kullanıcının iPhone'u (iOS)"]
    subgraph app["«bileşen» İlaç Takip uygulaması (Expo SDK 58, React Native)"]
      direction TB
      l1["Ekranlar: src/app/ (Expo Router)"] --> l2["Kancalar: src/hooks/"]
      l2 --> l3["Durum: src/context/"]
      l3 --> l4["Servisler: src/services/"]
      l4 --> l5["Saf alan: models/, validation/, utils/, errors/"]
      l4 --> ad["Adaptörler: services/local/, services/remote/,<br/>NotificationService, PhotoService, AuthService"]
    end
    as[("AsyncStorage<br/>u:&lt;userId&gt;:medications, doseLogs, outbox ...")]
    fs[("Dosya sistemi: photos/, labs/")]
    ln["iOS yerel bildirimleri (expo-notifications)"]
    bg["Arka plan görevi (expo-background-task, 15 dk)"]
    pdf["PDF ve paylaşma (expo-print, expo-sharing)"]
  end

  subgraph aileTel["«cihaz» Aile üyesinin telefonu"]
    app2["«bileşen» Aynı uygulama, aile rolü<br/>(Aile paneli, NO_REMINDERS)"]
    cache2[("Geçici önbellek: cache/labs/<br/>(24 saat, çıkışta silinir)")]
  end

  subgraph supa["«bulut» Supabase: AB – İrlanda (eu-west-1)"]
    auth["Auth"]
    db[("PostgreSQL + RLS<br/>RPC: record_dose, skip_dose, undo_dose, mark_delivered,<br/>create_invite_code, redeem_invite_code")]
    cron["pg_cron + pg_net (5 dk), Vault"]
    st[("Storage: medication-photos, lab-files")]
    rt["Realtime"]
    ef1["Edge Function aile-bildirimi<br/>(domain/server-rules kopyası)"]
    ef2["Edge Function hesabi-sil"]
    ef3["«planlanan» Edge Function talimat analizi"]:::planned
  end

  claude["«planlanan» Claude API"]:::planned
  mail["E-posta servisi (Resend)"]

  ad --> as & fs & ln & pdf
  bg --> ad
  ad -- "HTTPS, herkese açık anahtar + oturum (JWT)" --> auth
  ad -- "HTTPS, satırlar ve RPC" --> db
  ad -- "yükleme, imzalı adres" --> st
  rt -- "değişiklik (WebSocket)" --> ad
  app2 -- "HTTPS" --> db & st
  rt -- "değişiklik" --> app2
  app2 --> cache2
  db --- rt
  ad -. "talimat metni" .-> ef3
  ef3 -. "gizli API anahtarı" .-> claude
  cron -- "x-cron-secret" --> ef1
  ef1 -- "service_role" --> db
  ef1 -- "uyarı e-postası" --> mail
  mail -- "e-posta" --> aileTel
  ad -- "taze oturum (JWT)" --> ef2
  ef2 -- "fotoğraflar ve tahlil dosyaları, sonra kullanıcı" --> st & auth

  classDef planned fill:#f4f4f4,stroke:#777,stroke-width:1px,stroke-dasharray:6 4,color:#444
```
