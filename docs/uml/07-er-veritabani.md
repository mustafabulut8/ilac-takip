# 7. ER diyagramı: Supabase veritabanı

Diyagram, `supabase/migrations/` altındaki migration'lardan çıkarılan veritabanı şemasını gösteriyor. Rapordaki 8. bölümde de kullanılacak. Her kullanıcının `auth.users` ile bire bir eşleşen bir `profiles` satırı var; rolü (`rol`: sade, standart, aile) burada tutuluyor. `medications` ve `dose_logs` ilacın sahibine (`owner_id`) bağlı. `dose_logs.id`, ilaç kimliği + tarih + saat olarak denetleniyor (`dose_logs_id_matches`); bu yüzden aynı doz iki kez yazılamıyor. `medications.delivered_at` "telefona ulaştı" bilgisini, `deleted_at` yumuşak silmeyi, `server_updated_at` eşitleme imlecini taşıyor. Aile bağlantısı `care_links` tablosunda iki profil arasında kuruluyor: `caregiver_id` aile üyesi, `patient_id` yakın; aynı çift bir kez bulunabiliyor. `invite_codes` ve `invite_attempts` eşleştirmeyi ve deneme sınırını (ADR-023), `health_consent_events` rıza geçmişini (ADR-021), `device_status` ise `reminders_until` bilgisini (ADR-026) tutuyor. 3. parçada `profiles.time_zone` (telefonun saat dilimi, ADR-038), sunucu görevinin bulduğu olaylar için `family_alerts` (`unique (patient_id, dose_id, kind)` bir olayı bir kez yazar, ADR-033), aile üyesi × kanal başına teslimat için `alert_deliveries` (`seen_at` "Gördüm", `attempts` e-posta denemesi, ADR-034) ve e-posta tercihi için `notification_preferences` eklendi. Bütün tablolarda RLS açık. Silme `on delete cascade` ile profilden aşağı iniyor; `created_by` ve `used_by` ise `set null` oluyor. Hesap silmede (ADR-037) kullanıcı silinince bütün bu satırlar gidiyor; aile üyesinin yakınına eklediği ilaç kalıyor, yalnızca `created_by` boşalıyor. Fotoğraflar Storage'daki `medication-photos` kovasında; `photo_path`, sahibin kimliğiyle başlamak zorunda. 5. parçada `lab_results` eklendi (ADR-041, ADR-042): tahlilin başlığı, türleri (`kinds`, 7 Aralık'tan beri dizi: kan + idrar olabilir), tarihi, yeri, notu ve sayfaları (`files`, en fazla 10 öğelik JSON dizisi: yol, küçük resim yolu, boyut, görünen ad). Değer alanı yok (ADR-028). İlaçlardaki gibi kimliği telefon üretiyor, son yazan kazanıyor, `deleted_at` yumuşak siliyor; tetikleyici kişi başına 200 tahlil ve 100 MB sınırını uyguluyor. Dosyalar özel `lab-files` kovasında, `<sahip>/<tahlil>/` klasörlerinde.

Çıktı: [`cikti/07-er-veritabani.svg`](cikti/07-er-veritabani.svg), [`cikti/07-er-veritabani.png`](cikti/07-er-veritabani.png)

```mermaid
erDiagram
  AUTH_USERS ||--|| profiles : "id (on delete cascade)"
  profiles ||--o{ medications : "owner_id"
  profiles |o--o{ medications : "created_by (set null)"
  profiles ||--o{ dose_logs : "owner_id"
  medications ||--o{ dose_logs : "medication_id"
  profiles ||--o{ lab_results : "owner_id"
  profiles |o--o{ lab_results : "created_by (set null)"
  profiles ||--o{ care_links : "caregiver_id (aile)"
  profiles ||--o{ care_links : "patient_id (yakın)"
  profiles ||--o{ invite_codes : "owner_id"
  profiles |o--o{ invite_codes : "used_by (set null)"
  profiles ||--o{ invite_attempts : "user_id"
  profiles ||--o{ health_consent_events : "user_id"
  profiles ||--o| device_status : "owner_id"
  profiles ||--o{ family_alerts : "patient_id"
  family_alerts ||--o{ alert_deliveries : "alert_id"
  profiles ||--o{ alert_deliveries : "caregiver_id"
  profiles ||--o| notification_preferences : "user_id"

  AUTH_USERS {
    uuid id PK "Supabase Auth (auth.users)"
  }
  profiles {
    uuid id PK,FK "auth.users.id"
    text ad "1-100 karakter"
    text rol "sade | standart | aile"
    text time_zone "IANA adı, pg_timezone_names"
    timestamptz olusturma_zamani
  }
  lab_results {
    text id PK "1-64 karakter"
    uuid owner_id FK
    uuid created_by FK "boş olabilir"
    text title "1-80 karakter"
    text_array kinds "1-4, tekrarsız: kan, idrar, goruntuleme, diger"
    date taken_on "bugünden sonra olamaz"
    text place "en fazla 80"
    text note "en fazla 500"
    jsonb files "1-10 sayfa, her biri en fazla 10 MB"
    timestamptz created_at
    timestamptz updated_at
    timestamptz server_updated_at "eşitleme imleci"
    timestamptz deleted_at "yumuşak silme"
  }

  medications {
    text id PK "1-64 karakter"
    uuid owner_id FK
    uuid created_by FK "boş olabilir"
    text name
    text dose
    text form "10 form"
    numeric amount "0-1000"
    text unit
    text location
    text meal_timing "empty | full | any"
    text_array times "text[], 1-24 saat, HH:MM"
    jsonb schedule "daily | weekdays"
    jsonb duration "continuous | days"
    date start_date
    jsonb past_plans
    numeric stock "0-999, yarım adım"
    numeric low_stock_threshold
    boolean marked_low
    text photo_path "owner_id/... ile başlar"
    timestamptz created_at
    timestamptz updated_at
    timestamptz server_updated_at "eşitleme imleci"
    timestamptz deleted_at "yumuşak silme"
    timestamptz delivered_at "telefona ulaştı"
  }
  dose_logs {
    text id PK "medication_id_tarih_saat"
    uuid owner_id FK
    text medication_id FK
    date scheduled_date
    text scheduled_time "HH:MM"
    text status "taken | skipped"
    timestamptz taken_at "status=taken ise dolu"
    timestamptz created_at
    timestamptz server_updated_at
  }
  care_links {
    uuid id PK
    uuid caregiver_id FK,UK "aile üyesi"
    uuid patient_id FK,UK "yakın, caregiver_id ile farklı"
    text relation_label "1-40 karakter"
    timestamptz created_at
  }
  invite_codes {
    uuid id PK
    text code "6 hane"
    uuid owner_id FK
    timestamptz expires_at "24 saat"
    timestamptz used_at
    uuid used_by FK
    timestamptz revoked_at
    timestamptz created_at
  }
  invite_attempts {
    bigint id PK
    uuid user_id FK
    timestamptz attempted_at "yalnızca başarısız deneme"
  }
  health_consent_events {
    bigint id PK
    uuid user_id FK
    text action "granted | withdrawn"
    text text_version "1-20 karakter"
    timestamptz created_at
  }
  device_status {
    uuid owner_id PK,FK
    timestamptz reminders_until
    timestamptz last_synced_at
    timestamptz updated_at
  }
  family_alerts {
    uuid id PK
    uuid patient_id FK
    text dose_id "UK (patient_id, dose_id, kind)"
    text medication_id
    text medication_name
    text kind "missed | very_early | late_over_2h"
    timestamptz scheduled_at
    timestamptz taken_at "missed ise boş"
    timestamptz created_at
  }
  alert_deliveries {
    uuid id PK
    uuid alert_id FK
    uuid caregiver_id FK
    text channel "panel | email; UK (alert_id, caregiver_id, channel)"
    timestamptz sent_at
    text error
    smallint attempts "1-3"
    timestamptz seen_at "Gördüm"
  }
  notification_preferences {
    uuid user_id PK,FK
    boolean email_alerts "varsayılan true"
  }
```
