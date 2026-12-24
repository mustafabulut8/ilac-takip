# Rapor verileri

Rapor için ham veri. Ölçüler `v1.0` etiketinde (24 Aralık 2026), `main` dalında `npm run kontrol` ile alındı. Proje adı: **İlaç Takip ve Aile Bilgilendirme Sistemi**.

## 1. Genel bilgiler

| Ölçü                            | Değer                                                                                                                                          |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| İlk commit                      | 1 Kasım 2026                                                                                                                                   |
| Sürüm etiketi                   | `v1.0` (24 Aralık 2026)                                                                                                                        |
| `main` üzerindeki commit sayısı | 240 (`v1.0`'da)                                                                                                                                |
| Etiketler                       | `v0.1-sprint1`, `v0.2-tema`, `v0.3-arayuz-tur1`, `v0.4-hesap-kalite`, `v0.5-aile-paneli`, `v0.5.1`, `v0.6-tur3`, `v0.6.1`, `v0.7-tur5`, `v1.0` |
| `fix` commit sayısı             | 24                                                                                                                                             |
| Mimari karar kaydı (ADR)        | 47                                                                                                                                             |
| UML diyagramı (`docs/uml/`)     | 20                                                                                                                                             |
| Hedef platformlar               | iOS ve Android (web hedef değil)                                                                                                               |
| Uygulama sürümü (`app.json`)    | 1.0.0                                                                                                                                          |

## 2. Teknolojiler ve sürümleri

### 2.1 Uygulama (çalışma zamanı)

| Teknoloji                                  | Sürüm             | Bu projedeki görevi                                                           |
| ------------------------------------------ | ----------------- | ----------------------------------------------------------------------------- |
| Expo SDK                                   | 58.1.0            | Uygulama çatısı; yerel modüller, derleme ve geliştirme sunucusu               |
| React Native                               | 0.88.1            | iOS ve Android arayüzü                                                        |
| React                                      | 19.3.0            | Bileşen modeli; React Compiler açık                                           |
| TypeScript                                 | 6.0.3             | Statik tipler (`strict`)                                                      |
| Expo Router                                | 58.0.33           | Dosya tabanlı yönlendirme, tipli rotalar, `Stack.Protected` ile rol kapıları  |
| expo-notifications                         | 58.1.10           | Yerel ilaç hatırlatmaları, erteleme, ikinci hatırlatma, bildirime dokunma     |
| @supabase/supabase-js                      | 2.119.2           | Hesap, veritabanı, depolama ve Realtime istemcisi                             |
| @react-native-async-storage/async-storage  | 2.2.0             | Telefonda veri (ilaç, doz, kuyruk, tahlil, ayar), kullanıcıya özel anahtarlar |
| zod                                        | 4.6.7             | Telefondan ve sunucudan okunan verinin doğrulanması; form doğrulaması         |
| expo-background-task / expo-task-manager   | 58.0.13 / 58.0.14 | Arka planda eşitleme                                                          |
| expo-network                               | 58.0.6            | Bağlantı durumu (`ConnectivityMonitor`)                                       |
| expo-image-picker / expo-image-manipulator | 58.0.10 / 58.0.16 | İlaç ve tahlil fotoğrafı çekme, küçültme ve sıkıştırma                        |
| expo-image                                 | 58.0.19           | Fotoğraf ve küçük resim gösterme                                              |
| expo-file-system                           | 58.0.15           | Fotoğraf ve tahlil dosyalarının telefonda saklanması                          |
| expo-print                                 | 58.0.9            | Doktor için PDF uyum raporu, çok sayfalı tahlilin PDF'i                       |
| expo-sharing                               | 58.0.24           | Rapor, tahlil ve davet kodunu paylaşma                                        |
| expo-speech                                | 58.0.4            | Doz bilgisini sesli okuma ("Dinle", uygulama açıkken okuma)                   |
| expo-haptics                               | 58.0.8            | Doz onayında titreşim                                                         |
| react-native-reanimated / gesture-handler  | 4.7.1 / 3.3.0     | Tahlil sayfasında yakınlaştırma, hareketler                                   |
| @expo-google-fonts/inter                   | 0.4.2             | Arayüz yazı tipi (Inter)                                                      |
| expo-dev-client                            | 58.0.22           | Gerçek telefonda geliştirme derlemesi                                         |

### 2.2 Sunucu

| Teknoloji                      | Sürüm                           | Bu projedeki görevi                                             |
| ------------------------------ | ------------------------------- | --------------------------------------------------------------- |
| Supabase (PostgreSQL)          | Bulut, AB – İrlanda (eu-west-1) | Hesaplar, tablolar, RLS, RPC'ler, tetikleyiciler                |
| Supabase Storage               | Bulut                           | `medication-photos` ve `lab-files` özel kovaları                |
| Supabase Realtime              | Bulut                           | Ailenin yaptığı ilaç ve tahlil değişikliği telefona anında iner |
| Supabase Edge Functions (Deno) | Deno 2.9.6 (yerelde)            | `aile-bildirimi` (sunucu görevi), `hesabi-sil`                  |
| pg_cron + pg_net               | Supabase eklentisi              | Her 5 dakikada sunucu görevini çağırır                          |
| Resend                         | Bulut e-posta servisi           | Aileye kaçırılan, çok erken ve geç doz e-postası                |
| Supabase CLI                   | 3.4.0                           | Migration gönderme, tip üretme (`npm run tipler`)               |

### 2.3 Geliştirme ve kalite araçları

| Araç                          | Sürüm                              | Görevi                                                          |
| ----------------------------- | ---------------------------------- | --------------------------------------------------------------- |
| Jest + jest-expo              | 30.5.2 / 58.0.16                   | Birim, bileşen, ekran ve tümleşik testler; kapsam eşikleri      |
| @testing-library/react-native | 14.1.0                             | Ekran ve bileşenleri kullanıcı gibi sınama (rol, etiket, metin) |
| Deno test                     | 2.9.6                              | Edge Function testleri                                          |
| ESLint                        | 9.39.5                             | Kod kuralları, erişilebilirlik kuralları                        |
| Prettier                      | 3.10.1                             | Biçim                                                           |
| dependency-cruiser            | 18.9.0                             | Katman kuralları                                                |
| knip                          | 6.48.0                             | Kullanılmayan dosya, dışa aktarım ve paket                      |
| husky                         | 9.1.7                              | Git kancaları (commit öncesi, commit mesajı)                    |
| lint-staged                   | 17.6.2                             | Yalnızca değişen dosyalarda lint, biçim, ilgili testler         |
| commitlint                    | 21.2.4                             | Conventional Commits denetimi                                   |
| GitHub Actions                | `ubuntu-latest`, Node 22, Deno 2.x | Her push ve PR'da `npm run kontrol`                             |
| Dependabot                    | Haftalık                           | npm güncelleme PR'ları                                          |
| Stitch                        | Tasarım aracı                      | Arayüz tasarımının kaynağı                                      |
| Mermaid                       | —                                  | UML diyagramları                                                |

## 3. Kod ölçüleri

| Ölçü                                                                | Değer                                                                                  |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| Kaynak dosya (`src/`, test, test yardımcısı ve üretilmiş tip hariç) | 338                                                                                    |
| Kaynak satırı                                                       | 23.749                                                                                 |
| Jest test dosyası (`__tests__/`)                                    | 154                                                                                    |
| Jest test satırı                                                    | 17.100                                                                                 |
| Test yardımcısı (`src/test-utils/`)                                 | 6 dosya, 665 satır                                                                     |
| RLS test dosyası (`rls-tests/`)                                     | 5 dosya, 1.562 satır                                                                   |
| Edge Function kaynağı (paylaşılan kural kopyası hariç)              | 566 satır                                                                              |
| Edge Function testleri                                              | 4 dosya, 534 satır                                                                     |
| Migration                                                           | 20 dosya, 2.059 satır SQL                                                              |
| Üretilmiş veritabanı tipi (`types/database.ts`)                     | 748 satır (elle yazılmaz)                                                              |
| **Jest test sayısı**                                                | **1.695** (154 takım, hepsi geçti)                                                     |
| **RLS test sayısı**                                                 | **76** (5 takım, gerçek Supabase projesine karşı; son çalıştırma 8 Aralık 2026, 76/76) |
| **Deno test sayısı**                                                | **18** (hepsi geçti)                                                                   |

### 3.1 Katmanlara göre kaynak dosyası

| Katman                                     | Klasör           | Dosya |
| ------------------------------------------ | ---------------- | ----- |
| Ekranlar                                   | `src/app`        | 44    |
| Bileşenler                                 | `src/components` | 87    |
| Kancalar                                   | `src/hooks`      | 48    |
| Durum                                      | `src/context`    | 7     |
| Servisler (yerel ve uzak adaptörler dahil) | `src/services`   | 70    |
| Modeller (10 ilaç formu dahil)             | `src/models`     | 26    |
| Doğrulama                                  | `src/validation` | 15    |
| Saf fonksiyonlar                           | `src/utils`      | 23    |
| Hatalar                                    | `src/errors`     | 10    |
| Sabitler ve tema                           | `src/constants`  | 6     |

### 3.2 Kapsam (Jest, `npm test`)

| Tür                   | Oran   | Kapsanan / toplam |
| --------------------- | ------ | ----------------- |
| Satır (lines)         | %97,91 | 3.378 / 3.450     |
| Deyim (statements)    | %97,01 | 3.899 / 4.019     |
| Dal (branches)        | %91,43 | 1.825 / 1.996     |
| Fonksiyon (functions) | %96,81 | 1.309 / 1.352     |

- Kapsam ölçülen klasörler: `services`, `models`, `validation`, `utils`, `hooks`, `context`, `errors`, `constants`, `domain`. Ekranlar ve bileşenler kapsam oranına girmez; onlar ekran ve bileşen testleriyle sınanır.
- Kapsam dışı: `services/index.ts` (bağlantılar), `services/supabase.ts`, `services/remote/**` (RLS testleri sınar), `config.ts`, `types/**`.
- **Eşikler** (altına düşerse `npm test` başarısız):

| Kapsam                                                    | Satır | Dal |
| --------------------------------------------------------- | ----- | --- |
| Genel                                                     | %80   | —   |
| `services/`, `models/`, `validation/`, `utils/`, `hooks/` | %90   | %85 |

## 4. Test türleri

| Tür                            | Nerede                                                       | Neyi kanıtlar                                                                                 | Örnek test adı                                                                                             |
| ------------------------------ | ------------------------------------------------------------ | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Birim (saf iş kuralı)          | `services/__tests__`, `models/__tests__`, `utils/__tests__`  | Doz durumu, zamanlama, plan ve bütçe kuralları saatten bağımsız ve doğru                      | "23:50 dozu gece yarısından sonra 30 dakika dolana kadar bekler, sonra kaçırılır" (`DoseCalculator.edges`) |
| Bildirim bütçesi               | `ReminderPlanner.*.test.ts`                                  | iOS 64 sınırında en yakın 60 hatırlatma kurulur, sığmayan varsa son bildirim uyarır           | "6 gün × 3 saat × 4 ilaç = 72 hatırlatmadan en yakın 60 kurulur"                                           |
| Sınır doğrulaması              | `validation/__tests__`                                       | Telefondan ve sunucudan gelen bozuk veri çökertmez, güvenli varsayılana düşer                 | "küçük harfle kaydedilmiş eski ad baş harfi büyük okunur" (`boundary`)                                     |
| Veri göçü                      | `migrations.test.ts`, `migration-corrupt.test.ts`            | Eski sürüm verisi kaybolmadan yeni şemaya geçer; bozuk kayıt yedeklenir                       | "okunamayan kayıt anı en eski gün sayılır; Geçmiş'te geriye gidilebilir"                                   |
| Çevrimdışı kuyruk ve eşitleme  | `Outbox*.test.ts`, `SyncService*.test.ts`, `LabSync.test.ts` | İnternet yokken yapılan değişiklik kaybolmaz, birleşir ve sırayla gider                       | "aynı ilacın değişiklikleri tek kayıtta birleşir; silme önceki değişikliğin yerini alır"                   |
| Tümleşik (servisler birlikte)  | `*.integration.test.ts`                                      | Gerçek servisler sahte depo ve saatle birlikte doğru çalışır                                  | "saat değişince eski saatin bildirimi kalkar, yenisi kurulur" (`reminders.integration`)                    |
| Kanca                          | `hooks/__tests__`                                            | Ekranın kullandığı durum ve zamanla değişim                                                   | "00:10'da dünün 23:50 dozu bekliyor olarak listede, ilerlemeye sayılmaz" (`midnight`)                      |
| Bileşen                        | `components/__tests__`                                       | Kartlar, satırlar ve pencereler doğru metni ve düğmeyi gösterir                               | "kürün son günü bitince \"Süresi tamamlandı\" yazar" (`medication-card`)                                   |
| Ekran                          | `src/__tests__/screens`                                      | Rol ve moda göre ekranın tamamı kullanıcı gözüyle                                             | "ilaç ekleme düğmesi yoktur; ilaç yoksa yakının ekleyeceğini söyler" (`sade`)                              |
| Karakterizasyon                | `ayarlar.test.tsx`, `settings-row.test.tsx` vb.              | Yeniden düzenlemeden önce mevcut davranışı kilitler                                           | "basılabilen satır düğmedir, değeri okunur ve dokununca çalışır"                                           |
| Erişilebilirlik: dokunma alanı | `touch-targets.test.tsx`                                     | Her dokunulabilir öğe etiketli, rollü ve en az 48pt                                           | "%s: etiketli, rollü ve en az 48pt"                                                                        |
| Erişilebilirlik: yazı sığması  | `text-fit.test.ts`                                           | Sabit metinlerin her kelimesi en büyük yazı boyunda en dar telefona sığar (Inter ölçüleriyle) | "telefonun yazı boyu büyür ama hiçbir yazı büyütmeyle 30pt'yi geçmez"                                      |
| Tema ve kontrast               | `theme.test.ts`                                              | Renkler kararlaştırılan değerde; yazı ve zemin kontrastı en az 4,5:1                          | "vurgu rengi beyaz yazı için yeterli değildir"                                                             |
| Kural kilidi                   | `date-field-rule.test.ts`, `no-ai-copy.test.ts`              | Mimari karar geri dönmez (tek tarih alanı; kullanıcı metninde yapay zekâ yok)                 | "src/%s içinde görünen metinde geçmez" (`no-ai-copy`)                                                      |
| Yükleme sırası                 | `load-order.test.ts`                                         | Modül yüklenirken sabit henüz yoksa uygulama çökmez (v0.6.1 hatası)                           | "ReminderSettingsStore yüklenirken varsayılan ayar henüz yoksa çökmez"                                     |
| Varlık denetimi                | `notification-sounds.test.ts`                                | Bildirim sesleri doğru biçimde ve uygulamaya gömülü                                           | "her ses expo-notifications eklentisiyle uygulamaya gömülür"                                               |
| RLS (gerçek sunucu)            | `rls-tests/rls.test.ts`                                      | Satır düzeyi güvenlik: kim neyi okur ve yazar                                                 | "rızasız kişi sunucuya ilaç yazamaz ve kod üretemez"                                                       |
| RLS: oturumsuz erişim          | `rls-tests/anon.test.ts`                                     | Oturum açmamış istemci hiçbir tabloyu okuyamaz, RPC çağıramaz                                 | "hiçbir tabloyu okuyamaz, RPC çağıramaz"                                                                   |
| RLS: deneme sınırı             | `rls-tests/rate-limit.test.ts`                               | Davet kodu kaba kuvvetle denenemez                                                            | "kullanılmış ve yanlış kod reddedilir; 5 başarısızdan sonra doğru kod da reddedilir"                       |
| Adaptör (gerçek sunucu)        | `rls-tests/adapters.test.ts`                                 | Uzak depolar gerçek Supabase ile çalışır; eski yazma yeniyi ezmez                             | "eski sürümle yazma false döner; repository güncel hâli çekip StaleWriteError fırlatır"                    |
| Hesap silme (gerçek sunucu)    | `rls-tests/account-deletion.test.ts`                         | Hesap silinince veri ve dosyalar gider                                                        | —                                                                                                          |
| Edge Function (Deno)           | `supabase/functions/**/*.test.ts`                            | Sunucu görevi saat dilimi, yeniden deneme ve hata yalıtımı; hesap silme hata kodları          | "bir hastanın hatası görevi durdurmaz" (`aile-bildirimi/job`)                                              |
| Elle test                      | Gerçek iPhone (Release) ve simülatör                         | Bildirim, ses, kamera, arka plan ve iki telefonla aile akışı                                  | Bölüm 10                                                                                                   |

## 5. Kalite kapıları

`npm run kontrol` sırayla şunları çalıştırır; biri başarısızsa iş bitmiş sayılmaz:

1. `tsc --noEmit` (tip kontrolü)
2. `expo lint` + `prettier --check` (kurallar ve biçim)
3. `depcruise` (katman kuralları)
4. `knip` (kullanılmayan kod)
5. `npm run paylas -- --kontrol` (sunucu kural kopyası kaynakla aynı mı)
6. `deno check` + `deno test` (Edge Function'lar)
7. `jest --coverage` (kapsam eşikli testler)

| Araç                                     | Ne yapar                                                                                                                                                                                                                                      |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **CI** (`.github/workflows/kontrol.yml`) | Her push ve PR'da Node 22 ve Deno 2.x ile `npm ci` ve `npm run kontrol` zincirinin tamamını çalıştırır. Kapsam raporunu `kapsam-raporu` adıyla saklar.                                                                                        |
| **husky `pre-commit`**                   | `lint-staged` çalıştırır. `.ts/.tsx` dosyalarında `eslint`, `prettier --write` ve `jest --findRelatedTests`; `.js/.cjs/.json/.md` dosyalarında `prettier --write`.                                                                            |
| **husky `commit-msg`**                   | Commit mesajını commitlint ile denetler.                                                                                                                                                                                                      |
| **commitlint**                           | `@commitlint/config-conventional` kullanır. İzinli türler: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `ci`, `build`, `perf`, `style`, `revert`. Başlık en fazla 100 karakter. Türkçe özel adlar için büyük/küçük harf kuralı kapalı. |
| **TDD izi**                              | Hata düzeltmede önce `test(...): ... (kırmızı)`, sonra `fix(...)` commit'i atılır. Kırmızı commit yalnızca `--no-verify` ile geçer.                                                                                                           |
| **paylas** (`scripts/share-rules.mjs`)   | Sunucu görevinin kullandığı iş kurallarını (`domain/server-rules.ts`'in import ağacı) Edge Function'lara Deno biçiminde kopyalar. `--kontrol` kopya kaynaktan farklıysa hata verir; böylece telefon ve sunucu aynı kuralı kullanır.           |
| **knip**                                 | Kullanılmayan dosya, dışa aktarım ve paketleri yakalar. Girişler: ekranlar, RLS testleri, `server-rules.ts`, betikler.                                                                                                                        |

### 5.1 dependency-cruiser kuralları

| Kural                                  | Ne yasaklar                                                                                                                          |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `dongusel-bagimlilik`                  | Döngüsel bağımlılık                                                                                                                  |
| `arayuz-yalnizca-alt-katmanlar`        | Ekran ve bileşenlerin hooks, components, models, utils ve constants dışındaki katmanları (servis, doğrulama, hata, durum) kullanması |
| `kok-duzen-yalnizca-saglayicilar`      | Düzen dosyalarının (`_layout.tsx`) sağlayıcı kurmak dışında servis ve doğrulamaya erişmesi                                           |
| `arayuz-dis-servis-yok`                | Ekran ve bileşenlerin Supabase, AsyncStorage, bildirim ve dosya sistemi paketlerini doğrudan kullanması                              |
| `saf-alan-katmani`                     | Modellerin ve iş kurallarının React, React Native, Expo veya Supabase import etmesi                                                  |
| `tahlil-yorum-yok`                     | Tahlil kodunun yapay zekâ, OCR veya metin tanıma modülü kullanması (ADR-028)                                                         |
| `servis-arayuzu-bilmez`                | Servislerin ekran, bileşen, kanca ve duruma erişmesi                                                                                 |
| `alt-katman-ust-katmani-bilmez`        | Model, yardımcı, doğrulama, hata ve sabitlerin üst katmanlara erişmesi                                                               |
| `model-ve-yardimci-dogrulamayi-bilmez` | Model ve yardımcıların doğrulamayı import etmesi                                                                                     |

### 5.2 ESLint kuralları

| Kural                                                                  | Ne yapar                                                                                                                | Düzey |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | ----- |
| `eslint-config-expo` + `eslint-config-prettier`                        | Expo'nun temel kuralları; biçim kuralları Prettier'a bırakılır                                                          | —     |
| `react-hooks` (recommended-latest)                                     | Kanca kuralları; hepsi hata düzeyinde                                                                                   | error |
| `react-native-a11y/*` (9 kural)                                        | Erişilebilirlik özelliklerinin geçerliliği, iç içe dokunulabilir öğe yasağı                                             | error |
| `ilac/touchable-a11y` (projeye özel, `eslint-rules/touchable-a11y.js`) | `Pressable` ve Touchable* için `accessibilityLabel` ve `accessibilityRole`; `Switch` ve `TextInput` için etiket zorunlu | error |
| `@typescript-eslint/no-explicit-any`                                   | `any` yasak                                                                                                             | error |
| `@typescript-eslint/no-unused-vars`                                    | Kullanılmayan değişken (`_` önekli hariç)                                                                               | error |
| `no-restricted-imports` / `no-restricted-syntax`                       | Eski tarih adımlayıcısı ve takvim paketleri geri gelemez; tarih yalnızca ortak `DateField` ile girilir (ADR-044)        | error |
| `max-lines` (300) / `max-lines-per-function` (60)                      | Dosya ve fonksiyon uzunluğu (testlerde kapalı). `v1.0`'da 19 uyarı var, hata yok                                        | warn  |

## 6. Mimari karar kayıtları (ADR)

| No  | Başlık                                                      | Karar (tek cümle)                                                                                                                               |
| --- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| 001 | iOS Push Notifications yetkisi kaldırıldı                   | Ücretsiz Apple hesabı push yetkisini imzalayamadığı için `enableRemoteNotifications: false`; yalnızca yerel bildirim kullanılır.                |
| 002 | Modüler ve OOP yapıya geçiş                                 | Kod ekran, kanca, durum, servis sınıfı, model, doğrulama, hata ve saf fonksiyon katmanlarına ayrıldı.                                           |
| 003 | Yaşlı kullanıcı da ilaç ekleyebilir                         | İlaç eklemek için aile gerekmez, eşleşme isteğe bağlıdır (sonra ADR-015 ile daraltıldı).                                                        |
| 004 | İlaç ekleme 9 adımlı sihirbazla                             | Tek uzun form yerine adım adım ilerleyen sihirbaz kullanılır.                                                                                   |
| 005 | On ilaç formu ve yarım tablet                               | On form desteklenir; sayılanlarda stok adetle, sayılmayanlarda "Bitmek üzere" ile izlenir, tablette yarım doz vardır.                           |
| 006 | Kullanım sıklığı ve süresi                                  | Sıklık "her gün" veya "belirli günler", süre "sürekli" veya "belirli gün sayısı"; "gerektiğinde" kapsam dışı.                                   |
| 007 | Alt menü üç sekmeli, Ayarlar profil ikonunda                | Alt menü Bugün, İlaçlarım, Geçmiş (sonra Tahlillerim eklendi); Ayarlar profil ikonundan açılır.                                                 |
| 008 | Uygulama tavsiye vermez                                     | Tasarımdaki sağlık tavsiyesi, eczane ve telefon kartları bilinçli olarak kaldırıldı.                                                            |
| 009 | Logo özgün çizim                                            | Logo kapsül, onay rozeti ve ilerleme yayından oluşan özgün çizimdir.                                                                            |
| 010 | Arayüz ölçüleri ve renkleri                                 | Stitch ekranları arasındaki farklar tek değerde toplandı (tema).                                                                                |
| 011 | Başarı ve kaçırıldı renkleri                                | Başarı `#2E7D32`, kaçırıldı `#C62828`; yazılı karar Stitch'le çelişirse karar geçerlidir.                                                       |
| 012 | Veri modeli v2                                              | İlaca miktar, birim, yer, aç/tok, sıklık, süre, başlangıç, stok sınırı ve geçmiş planlar eklendi; eski anahtarlar değişmedi.                    |
| 013 | Hatırlatma planlaması ve erteleme                           | Hatırlatma kimlikleri ilaç ve saatten türetilir; erteleme 10 dakikadır ve ayrı kimlik taşır.                                                    |
| 014 | 1. tur ekran kararları                                      | 1. tur ekranlarındaki metin, düzen ve davranış ayrıntıları tek tabloda kesinleşti.                                                              |
| 015 | Üç rol: Sade, Standart, Aile                                | Uygulamada Sade mod, Standart mod ve Aile paneli olmak üzere üç rol vardır.                                                                     |
| 016 | Supabase anahtarları ve veri bölgesi                        | Uygulamada yalnızca publishable anahtar bulunur, veri RLS ile korunur; proje AB – İrlanda'dadır.                                                |
| 017 | Prototipte e-posta doğrulaması kapalı                       | Kayıt olan kullanıcı e-postasını doğrulamadan oturum açar (yalnızca prototip).                                                                  |
| 018 | Hesap, oturum ve rol yönlendirmesi                          | Profil satırını kayıt tetikleyicisi oluşturur; ana ekranı saf `homeRouteOf` rol ve oturuma göre seçer.                                          |
| 019 | SOLID, TDD ve otomatik kalite kuralları                     | Geliştirme TDD ile yapılır; tip, lint, katman, kullanılmayan kod ve kapsam kapıları zorunludur.                                                 |
| 020 | Repository, saf alan, sınır doğrulaması, commit standardı   | Servisler yalnızca depo arayüzlerine bağlıdır, alan katmanı platformdan bağımsızdır, sınırda zod doğrular, commit'ler Conventional Commits'tir. |
| 021 | Sağlık verisi için açık rıza (KVKK)                         | Sunucuya sağlık verisi yazmak için ayrı ekranda açık rıza alınır; geri alınınca sunucudaki veri silinir, telefondaki kalır.                     |
| 022 | Bulut eşitleme ve outbox                                    | Yazma önce telefona yapılır, değişiklik kuyruğa girer ve internet varken sırayla gönderilir; son yazan kazanır.                                 |
| 023 | Davet kodu ve aile bağlantısı                               | Hasta 6 haneli, 24 saat geçerli, tek kullanımlık kod üretir; yalnızca aile rolü kodu kullanır.                                                  |
| 024 | İlaç fotoğrafı deposu                                       | Fotoğraf 1080 piksel ve JPEG %70 olarak özel `medication-photos` kovasında sahibin klasöründe tutulur.                                          |
| 025 | Aile paneli ve `reminders_until`                            | Panel her yakın için kart gösterir; durumlar telefonla aynı `DoseCalculator` ile hesaplanır.                                                    |
| 026 | Bildirim bütçesi (64 sınırı)                                | Tek bütçe 60 bildirimdir; sığmayan varsa son bildirim uyarır, aile 48 saat kala bilgilendirilir.                                                |
| 027 | Hesaba özel yerel veri                                      | Telefondaki her anahtar `u:<kullanıcı>:` önekiyle kullanıcıya özeldir; çıkışta veri silinmez.                                                   |
| 028 | Güvenilirlik ilkesi: tıbbi yorum yok                        | Uygulama tıbbi yorum yapmaz, tahlil değerlerini okumaz ve yorumlamaz.                                                                           |
| 029 | WhatsApp bildirimi kapsam dışı                              | WhatsApp gelecek çalışmadır; bildirimler kanal yapısıyla (Strategy) kurulur.                                                                    |
| 030 | Doz zamanlaması, çok erken sorusu, "Geri al"                | Zamanlama saklanmaz, hesaplanır (±30 dk zamanında, 2 saatten erken "çok erken" ve sorulur); onay geri alınabilir.                               |
| 031 | İkinci hatırlatma                                           | Doz saatinden 30 dakika sonra tek seferlik ikinci hatırlatma bütçe içinde kurulur.                                                              |
| 032 | Doz atlama                                                  | `DoseLog`'a isteğe bağlı `skipped` durumu eklendi; atlama "Geri al" ile kaldırılabilir.                                                         |
| 033 | Sunucu görevi, kural paylaşımı, saat dilimi                 | `pg_cron` her 5 dakikada `aile-bildirimi`'ni çağırır; görev telefonla aynı kopyalanmış kuralları ve hastanın saat dilimini kullanır.            |
| 034 | Bildirim kanalları ve e-posta                               | `AlertChannel` arayüzüyle panel ve e-posta kanalları; birinin hatası diğerini durdurmaz, e-posta Resend ile.                                    |
| 035 | Doktor için PDF uyum raporu                                 | Uyum oranı ve alınan, kaçırılan, atlanan, erken, geç sayıları seçilen dönem için telefonda PDF olarak üretilir.                                 |
| 036 | Silinen ilaçların arşivi                                    | Silinen ilaç arşive yazılır, böylece Geçmiş'teki eski dozları görünür kalır.                                                                    |
| 037 | Hesap silme                                                 | Edge Function `hesabi-sil` taze oturumu doğrular, dosyaları ve hesabı siler.                                                                    |
| 038 | Profil düzenleme ve saat dilimi                             | Ad Profil ekranından değiştirilir; telefonun saat dilimi sunucu görevi için profile yazılır.                                                    |
| 039 | Sesli bildirim                                              | Hatırlatma "İlaç vakti" sesiyle gelir (Türkçe, English, Standart); uygulama açıkken doz bilgisi okunur.                                         |
| 040 | Atlanan doz aileye bilgi olarak                             | Atlanan doz "Son uyarılar"da gri bilgi kartı olarak görünür, e-posta gönderilmez.                                                               |
| 041 | Tahlillerim: veri, erişim, çevrimdışı                       | Yalnızca dosya ve kullanıcının yazdığı bilgi saklanır; aile görür ve ekler, internetsiz eklenen kuyrukta bekler.                                |
| 042 | Tahlil dosyalarının boyutu, kotası, temizliği               | Fotoğraf 2048 piksel ve JPEG %75; dosya başına 10 MB, kişi başına 200 tahlil ve 100 MB.                                                         |
| 043 | Aile telefonunda tahlil dosyaları kalıcı tutulmaz           | Ailenin açtığı sayfalar geçici iner, 24 saatten eskiler, çıkışta ve hesap değişiminde silinir.                                                  |
| 044 | Tek tarih alanı ve ortak tahlil formu                       | Tarih her yerde ortak `DateField` ile rakamla girilir; bütün tahlil ekleme ve düzenleme ekranları tek formu kullanır.                           |
| 045 | Bildirim tercihleri                                         | Dört uyarı türü (sesli, normal, sessiz, hatırlatma yok) ve ilaç başına ayar; aile de ilaç ayarını değiştirebilir.                               |
| 046 | Büyük yazıda kelime ortadan bölünmez                        | Yazı en fazla 1,6 kat büyür; dar satırlar büyük yazıda alt alta geçer, ölçü testi bütün sabit metinleri tarar.                                  |
| 047 | Kod dondurması: yapay zekâ ile ilaç bilgisi gelecek çalışma | Çalışmayan "İlaç bilgisi" düğmesi kaldırıldı; kullanıcı metninde yapay zekâ geçmez, 4. parça gelecek çalışmadır.                                |

## 7. Veritabanı

Son hâli: 20 migration, son migration `20261208120000_reminder_preferences.sql` (8 Aralık 2026). 8 Aralık'tan sonra yeni migration yok. Kaynak: `supabase/migrations/`, üretilmiş tipler `app/src/types/database.ts`.

### 7.1 Tablolar

| Tablo                      | Sütunlar                                                                                                                                                                                                                                                                                                                | Not                                                                                                                       |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `profiles`                 | `id`, `ad`, `rol`, `olusturma_zamani`, `time_zone`                                                                                                                                                                                                                                                                      | `rol` ∈ {`sade`, `standart`, `aile`}; ad 1–100 karakter. Kayıtta `on_auth_user_created` tetikleyicisi oluşturur.          |
| `health_consent_events`    | `id`, `user_id`, `action`, `text_version`, `created_at`                                                                                                                                                                                                                                                                 | `action` ∈ {`granted`, `withdrawn`}; rıza geçmişi silinmez.                                                               |
| `care_links`               | `id`, `caregiver_id`, `patient_id`, `relation_label`, `created_at`                                                                                                                                                                                                                                                      | Kişi kendine bağlanamaz (`care_links_not_self`); etiket 1–40 karakter.                                                    |
| `invite_codes`             | `id`, `code`, `owner_id`, `created_at`, `expires_at`, `used_at`, `used_by`, `revoked_at`                                                                                                                                                                                                                                | 6 haneli rakam, 24 saat, tek kullanım.                                                                                    |
| `invite_attempts`          | `id`, `user_id`, `attempted_at`                                                                                                                                                                                                                                                                                         | Yalnızca başarısız denemeler; 5 başarısızdan sonra kilit.                                                                 |
| `medications`              | `id`, `owner_id`, `created_by`, `name`, `dose`, `form`, `amount`, `unit`, `location`, `meal_timing`, `times`, `schedule`, `duration`, `start_date`, `past_plans`, `stock`, `low_stock_threshold`, `marked_low`, `photo_path`, `reminder`, `updated_at`, `server_updated_at`, `delivered_at`, `deleted_at`, `created_at` | Kimliği telefon üretir; yumuşak silme; stok 0–999 ve yarımlı; `reminder` ∈ {`general`, `silent`, `off`} (8 Aralık).       |
| `dose_logs`                | `id`, `owner_id`, `medication_id`, `scheduled_date`, `scheduled_time`, `taken_at`, `status`, `server_updated_at`, `created_at`                                                                                                                                                                                          | Yalnızca alınan ve atlanan doz saklanır; atlamada `taken_at` boş.                                                         |
| `device_status`            | `owner_id`, `last_synced_at`, `reminders_until`, `reminder_mode`, `updated_at`                                                                                                                                                                                                                                          | Telefonun son bağlantısı ve hatırlatmaların bittiği an; `reminder_mode` ∈ {`voice`, `sound`, `silent`, `off`} (8 Aralık). |
| `family_alerts`            | `id`, `patient_id`, `dose_id`, `medication_id`, `medication_name`, `kind`, `scheduled_at`, `taken_at`, `created_at`                                                                                                                                                                                                     | Sunucu görevinin ürettiği olay: kaçırılan, çok erken, geç, atlanan.                                                       |
| `alert_deliveries`         | `id`, `alert_id`, `caregiver_id`, `channel`, `attempts`, `sent_at`, `seen_at`, `error`                                                                                                                                                                                                                                  | Her aile üyesine her kanaldan teslim; e-posta en fazla 3 kez denenir; "Gördüm" `seen_at` yazar.                           |
| `notification_preferences` | `user_id`, `email_alerts`                                                                                                                                                                                                                                                                                               | Aile üyesinin e-posta tercihi.                                                                                            |
| `lab_results`              | `id`, `owner_id`, `created_by`, `title`, `kinds`, `taken_on`, `place`, `note`, `files`, `updated_at`, `server_updated_at`, `deleted_at`, `created_at`                                                                                                                                                                   | Değer alanı yok (ADR-028); 1–10 dosya; birden çok tür (`kinds text[]`, 7 Aralık); Realtime yayınında.                     |

**Depolama kovaları (özel, imzalı adresle):**

| Kova                | Sınır               | Yol                                                       |
| ------------------- | ------------------- | --------------------------------------------------------- |
| `medication-photos` | 2 MB, yalnızca JPEG | `{sahip}/{ilaç}-{zaman}.jpg`                              |
| `lab-files`         | 10 MB, JPEG ve PDF  | `{sahip}/{tahlil}/{dosya}.jpg\|pdf`, küçük resim `-k.jpg` |

**RPC'ler (yalnızca oturumlu kullanıcı):** `create_invite_code`, `redeem_invite_code`, `grant_health_consent`, `withdraw_health_consent`, `record_dose`, `skip_dose`, `undo_dose`, `mark_delivered`. Yalnızca `service_role` için: `family_alert_patients`, `family_alert_recipients`.

**Tetikleyiciler:**

| Tetikleyici                  | Görevi                                                                                                                              |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `on_auth_user_created`       | Kayıtta ad ve rolden profil satırı oluşturur.                                                                                       |
| `medications_before_write`   | Ekleyeni sunucu yazar; gelecekten gelen saati düzeltir; eski değişiklik yeniyi ezmez (son yazan kazanır).                           |
| `dose_logs_before_write`     | Sunucu sürüm saatini (`server_updated_at`) yazar. Doz kaydını yalnızca sahibin kendi ilacı için yazması RLS politikasıyla sağlanır. |
| `device_status_before_write` | Sunucu saatini yazar.                                                                                                               |
| `lab_results_before_write`   | Ekleyeni sunucu yazar; tarih gelecekte olamaz; silinende başlık, not ve dosyalar tutulmaz; kişi başına 200 tahlil ve 100 MB.        |
| `lab_results_sort_kinds`     | Tahlil türlerini sıralı tutar.                                                                                                      |
| `profiles_check_time_zone`   | Saat dilimi adının geçerli olduğunu denetler.                                                                                       |

### 7.2 RLS politika özeti

Bütün tablolarda RLS açık. Yardımcı fonksiyonlar `private` şemasındadır ve API'den çağrılamaz: `is_caregiver_of`, `is_linked_with`, `has_health_consent`, `can_access_photo_folder`, `can_write_photo_folder`, `can_change_lab_folder`, `lab_files_valid`, `lab_kinds_valid`, `lab_usage`.

| Tablo / kova               | Okuma                                     | Yazma                                                                                                                                                                   |
| -------------------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `profiles`                 | Kendi profili ve bağlı olduğu kişilerinki | Yalnızca kendi ad ve rolü                                                                                                                                               |
| `health_consent_events`    | Yalnızca kendi kayıtları                  | Yalnızca RPC ile (`grant_`/`withdraw_health_consent`)                                                                                                                   |
| `care_links`               | Bağlantının iki tarafı                    | Aile etiketi değiştirir; iki taraf da bağlantıyı kaldırabilir; kurulum yalnızca `redeem_invite_code` ile                                                                |
| `invite_codes`             | Yalnızca kendi kodları                    | Yalnızca RPC ile; rıza gerekir                                                                                                                                          |
| `medications`              | Sahip ve bağlı aile                       | Sahip ve bağlı aile ekler, değiştirir, yumuşak siler; **sahibin rızası gerekir**                                                                                        |
| `dose_logs`                | Sahip ve bağlı aile                       | Yalnızca sahip (ve `record_dose`/`skip_dose`/`undo_dose`)                                                                                                               |
| `device_status`            | Sahip ve bağlı aile                       | Yalnızca sahip                                                                                                                                                          |
| `family_alerts`            | Bağlı aile                                | Yalnızca sunucu görevi (`service_role`)                                                                                                                                 |
| `alert_deliveries`         | Aile üyesi kendi teslimatlarını           | Aile yalnızca "gördü" işaretler                                                                                                                                         |
| `notification_preferences` | Kişi kendi tercihini                      | Kişi kendi tercihini                                                                                                                                                    |
| `lab_results`              | Sahip ve bağlı aile                       | Sahip ve bağlı aile ekler, değiştirir, yumuşak siler (7 Aralık); **rıza gerekir**                                                                                       |
| `medication-photos`        | Sahip ve bağlı aile                       | Sahip ve bağlı aile yükler, değiştirir, siler                                                                                                                           |
| `lab-files`                | Sahip ve bağlı aile                       | Sahip ve bağlı aile yükler, değiştirir, siler (7 Aralık'tan önce aile yalnızca kendi eklediğine dokunabiliyordu); yükleme ve değiştirmede rıza gerekir, silmede aranmaz |
| Oturumsuz (`anon`)         | Hiçbir tablo                              | Hiçbir RPC                                                                                                                                                              |

Rıza geri alınınca sunucudaki ilaçlar, dozlar, tahliller ve aile bağlantıları silinir; telefondaki veri kalır (ADR-021).

### 7.3 Edge Function ve cron işleri

| Ad               | Tetikleyen                                                                                                 | Görevi                                                                                                                                                                                                                                                                                                                                                               |
| ---------------- | ---------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `aile-bildirimi` | `pg_cron` işi `aile-bildirimi`, `*/5 * * * *` (her 5 dakika), `private.call_family_alert_job()` → `pg_net` | Rızası geçerli, saat dilimi dolu ve aile bağlı hastaların dozlarını hastanın saat diliminde hesaplar. Kaçırılan, çok erken, geç (2 saatten fazla) ve atlanan dozlar için `family_alerts` üretir. Panel ve e-posta kanallarına dağıtır. Yarım kalan dağıtımı tamamlar (6 saat penceresi), başarısız e-postayı 3 kez dener. Bir hastanın hatası diğerlerini durdurmaz. |
| `hesabi-sil`     | Uygulama (Ayarlar > Hesabımı sil)                                                                          | Anahtarı Auth sunucusuna doğrulatır, 5 dakikadan eski oturumu reddeder (`stale_session`). Fotoğraf ve tahlil dosyalarını, ardından hesabı siler (veri cascade ile gider).                                                                                                                                                                                            |

Paylaşılan kurallar: `supabase/functions/_shared/kurallar/`, `npm run paylas` ile uygulamadan üretilir, elle değiştirilmez.

## 8. Ekranlar

### 8.1 Hesap öncesi (oturum yok)

| Ekran                                       | Rota              |
| ------------------------------------------- | ----------------- |
| Hoş geldiniz (rol seçimi)                   | `hos-geldiniz`    |
| Kayıt                                       | `kayit`           |
| Giriş                                       | `giris`           |
| Şifremi unuttum                             | `sifremi-unuttum` |
| Aydınlatma Metni (KVKK; her durumda açılır) | `kvkk`            |

### 8.2 Kayıttan hemen sonra

| Ekran                | Rota                   | Kim                       |
| -------------------- | ---------------------- | ------------------------- |
| Bildirim izni        | `bildirim-izni`        | Yeni kayıt                |
| Sağlık verisi rızası | `saglik-verisi-rizasi` | Sade ve Standart          |
| Profil hatası        | `profil-hatasi`        | Profili okunamayan oturum |

### 8.3 Sade mod (yaşlı, en sade görünüm)

| Ekran                                                                                          | Rota                                                      |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Ana ekran: sıradaki doz, büyük "Aldım" düğmesi, "Dinle", "Bu dozu atla", "Tahlillerim" düğmesi | `sade`                                                    |
| Tahlillerim (tek sütun, yalnızca fotoğrafla ekleme)                                            | `tahlil/index`, `tahlil/ekle`                             |
| Tahlil detayı, tam ekran sayfa, düzenleme                                                      | `tahlil/[id]`, `tahlil/[id]/sayfa`, `tahlil/[id]/duzenle` |
| Doktor için rapor                                                                              | `rapor`                                                   |

Sade modda ilaç eklenmez, ilaçları yakını ekler.

### 8.4 Standart mod (yaşlı veya kendi ilacını yöneten kullanıcı)

| Ekran                                           | Rota                             |
| ----------------------------------------------- | -------------------------------- |
| Sekme: Bugün                                    | `(tabs)/index`                   |
| Sekme: İlaçlarım                                | `(tabs)/ilaclarim`               |
| Sekme: Geçmiş (haftalık)                        | `(tabs)/gecmis`                  |
| Sekme: Tahlillerim (filtre, arama, PDF yükleme) | `(tabs)/tahlillerim`             |
| İlaç ekle / düzenle (9 adımlı sihirbaz)         | `ilac-ekle`, `ilac-duzenle/[id]` |
| Tahlil ekle, detay, sayfa, düzenle              | `tahlil/*`                       |
| Doktor için rapor                               | `rapor`                          |

### 8.5 Aile paneli (aile üyesi)

| Ekran                                                      | Rota                                                           |
| ---------------------------------------------------------- | -------------------------------------------------------------- |
| Aile Paneli: her yakın için kart, "Son uyarılar", "Gördüm" | `aile`                                                         |
| Kodla bağlan                                               | `kodla-baglan`                                                 |
| Yakının ilaçları                                           | `yakin/[kisiId]`                                               |
| Yakına ilaç ekle / düzenle                                 | `yakin/[kisiId]/ilac-ekle`, `yakin/[kisiId]/ilac-duzenle/[id]` |
| Yakının raporu                                             | `yakin/[kisiId]/rapor`                                         |
| Yakının tahlilleri: liste, ekle, detay, sayfa, düzenle     | `yakin/[kisiId]/tahliller/*`                                   |

### 8.6 Ortak (oturumlu her rol)

| Ekran                                                     | Rota                |
| --------------------------------------------------------- | ------------------- |
| İlaç zamanı / Aldım onayı (bildirimden açılır)            | `aldim/[id]`        |
| Ayarlar                                                   | `ayarlar`           |
| Bildirim ayarları                                         | `bildirim-ayarlari` |
| Profil (ad)                                               | `profil`            |
| Kullanım biçimi (rol değiştirme)                          | `kullanim-bicimi`   |
| Ailemi bağla (davet kodu; Sade ve Standart, rıza gerekir) | `ailemi-bagla`      |
| Hesabımı sil                                              | `hesabi-sil`        |

Toplam rota dosyası: 39 ekran ve 5 düzen dosyası (`_layout.tsx`).

## 9. Elle test sonuçları

| Tarih          | Ortam                                            | Kapsam                                                                                                                                                               | Sonuç                                                                    |
| -------------- | ------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Kasım (1. tur) | iOS simülatörü                                   | 1. tur ekranları                                                                                                                                                     | Yalnızca görüntü olarak denendi                                          |
| 28 Kasım       | Gerçek telefon (Sade) + simülatör (Aile)         | Eşleşme, eşitleme, aile paneli                                                                                                                                       | Başarılı; arka plan eşitlemesi ve fotoğraf gerçek telefonda kaldı        |
| 6 Aralık       | Gerçek iPhone (Release, Sade) + simülatör (Aile) | 3. parçanın tamamı: kaçırılan doz (ses, ikinci hatırlatma, kırmızı kart, e-posta), çok erken (soru, "Geri al", e-posta), atla, sesli okuma, PDF, profil, hesap silme | Hepsi başarılı; çok erken dozun sunucuya gitmediği bulundu ve düzeltildi |
| 6 Aralık akşam | Gerçek telefon                                   | Açılış                                                                                                                                                               | Açılış çökmesi bulundu, `v0.6.1` ile düzeltildi                          |
| 7–10 Aralık    | Gerçek telefon (Sade) + simülatör (Aile)         | Tahlillerim, bildirim tercihleri, internetsiz kullanım, büyük yazı                                                                                                   | A5, A8, A10, A10b, B3, D1 bulguları; hepsi TDD ile düzeltildi            |

## 10. Bulunan ve düzeltilen hatalar

Her biri önce kırmızı testle gösterildi, sonra düzeltildi (`test(...) (kırmızı)` → `fix(...)`).

| Tarih                | Belirti                                                                           | Kök neden                                                                                                                                                               | Düzeltme                                                                                                                |
| -------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| 26 Kasım             | Düzenlemede eski bildirimin iptali başarısız olunca yeni saatler hiç kurulmuyordu | `tryCancel && trySync`: iptal başarısızsa eşitleme hiç çağrılmıyordu                                                                                                    | İptal sonucundan bağımsız olarak eşitleme deneniyor                                                                     |
| 26 Kasım             | Süresi dolan oturumda genel hata mesajı çıkıyordu                                 | Supabase hata kodu tabloda yoktu                                                                                                                                        | `toAuthError` tablosuna satır; "yeniden giriş yapın" mesajı                                                             |
| 26 Kasım             | Okunamayan kayıt anı Geçmiş'te geriye gitmeyi engelliyordu                        | Bozuk tarih için varsayılan yoktu                                                                                                                                       | Okunamayan an en eski gün sayılıyor                                                                                     |
| 26 Kasım             | Gece yarısından sonra dünün 23:50 dozu ana ekranda görünmüyordu                   | Liste yalnızca bugünün dozlarını alıyordu                                                                                                                               | `getVisibleDoses` dünün bekleyen dozunu 30 dakika daha gösteriyor                                                       |
| 27 Kasım             | Yanlış kişi aynı telefonda öncekinin ilaçlarını görebiliyordu                     | Yerel anahtarlar kullanıcıya özel değildi                                                                                                                               | `UserScopedStore` önekleri, şema v4 göçü (ADR-027)                                                                      |
| 27 Kasım             | Davet kodu deneme sınırı doğru denemeleri de sayıyordu                            | Sayaç her denemede artıyordu                                                                                                                                            | Yalnızca başarısız denemeler sayılıyor                                                                                  |
| 27 Kasım             | Supabase danışman uyarıları (RLS yardımcıları API'de açık)                        | Yardımcılar `public` şemadaydı                                                                                                                                          | `private` şemasına taşındı; RPC'ler yalnızca oturumlu                                                                   |
| 27 Kasım             | Release derlemesinde Supabase istemcisi sorun çıkarıyordu                         | Sunucu dışa aktarımı açıktı; istemci `window` olmayan ortamda oturum deposuna erişiyordu                                                                                | `web.output: single`; istemci `window` yokken depoya dokunmuyor                                                         |
| 2 Aralık             | Silinen ilacın dozları Geçmiş'te görünmüyordu                                     | İlaç silinince kaydı tamamen gidiyordu                                                                                                                                  | İlaç arşivi (ADR-036)                                                                                                   |
| 2 Aralık             | "ilker" gibi küçük harfli ad öyle görünüyordu                                     | Ad biçimlenmiyordu                                                                                                                                                      | Türkçe kurallarla `formatPersonName`                                                                                    |
| 5 Aralık             | Yakınına ilaç eklemiş aile üyesinin hesabı silinemiyordu                          | Silmede `created_by` "on delete set null" ile boşalıyor, `medications_before_write` bunu sahip değişikliği sayıp (`owner_change_forbidden`) bütün silmeyi geri alıyordu | Yalnızca `created_by` boşalıyor ve ekleyenin profili yoksa güncelleme kabul ediliyor                                    |
| 5 Aralık             | Sunucu görevi durursa uyarı dağıtımı yarım kalıyordu                              | Dağıtım tek adımdı, yeniden deneme yoktu                                                                                                                                | Yarım kalan dağıtım tamamlanıyor, e-posta 3 kez deneniyor                                                               |
| 6 Aralık             | Simülatörde onaylanan çok erken doz sunucuya hiç gitmedi                          | Kuyruk bir sonraki eşitlemeyi bekliyordu; hesap değişince eşitleme durdu                                                                                                | Kuyruğa giren değişiklik 500 ms içinde gönderiliyor; çıkışta 5 saniye deneniyor, kalan sayısı onayda yazıyor            |
| 6 Aralık             | Açılışta "Cannot read property 'secondReminder' of undefined" çökmesi             | Metro açıkken `git checkout` diskte ara durum bıraktı, Metro onu paketledi; sabit `undefined` kaldı                                                                     | Şemalar sabitleri ilk kullanımda okuyor (`z.lazy`), taşıma hatası çökertmiyor (`v0.6.1`); Metro açıkken checkout yasağı |
| 6 Aralık             | Aile Paneli saat ilerleyince doz durumunu güncellemiyordu                         | Durum yalnızca sunucudan okununca hesaplanıyordu                                                                                                                        | Okuma ve hesap ayrıldı; 30 saniyede bir yeniden hesap                                                                   |
| 7 Aralık             | Rıza geri alınıp yeniden verilince ilaç fotoğrafı sunucuya gitmiyordu             | Sunucudaki fotoğraf rızayla silinmişti ama telefondaki ilaçta eski sunucu yolu duruyordu                                                                                | İlk yüklemede eski yol boşaltılıyor, fotoğraf yeniden yükleniyor                                                        |
| 7 Aralık             | Silinen tahlil karşı telefonda kalıyordu                                          | `lab_results` Realtime yayınında değildi                                                                                                                                | Realtime ile anında kalkıyor                                                                                            |
| 7 Aralık             | Tahlil araması tür adını ve notu bulmuyordu                                       | Arama yalnızca başlıktaydı                                                                                                                                              | Tür adı ve not da aranıyor                                                                                              |
| 10 Aralık (A5, A10b) | İnternet gelince "Gönderilmedi" ve "İnternet yok" uyarısı kalkmıyordu             | Bağlantı "çevrimiçi" varsayımıyla başlıyordu; iOS askıdaki uygulamaya olayı teslim etmiyordu; geri gelişte eski eşitlemeye katılınıyordu                                | Tek kaynak `ConnectivityMonitor`; öne gelişte ve 5 saniyede bir taze okuma, geri gelişte yeni eşitleme                  |
| 10 Aralık (A8)       | Aile tahlil detayına geçince yakının adı kayboluyordu                             | Expo Router düzen dosyasına odaktaki ekranın parametrelerini veriyor                                                                                                    | `FamilyMemberProvider` son bilinen adı koruyor                                                                          |
| 10 Aralık (A10)      | Çevrimdışı uyarısı tahlil detayında ekran dışındaydı                              | Uyarı sayfaların altındaydı                                                                                                                                             | Uyarı en üstte; düzenlemede "Kaydet" kapalı                                                                             |
| 10 Aralık (B3)       | Sade'de "Hatırlatma istemiyorum" onayı görünmüyordu                               | Onay listenin içinde, son seçeneğin altındaydı                                                                                                                          | Ortada açılan büyük pencere                                                                                             |
| 10 Aralık (D1)       | Büyük yazıda kelimeler ortadan bölünüyordu ("İla-ç ekl-e")                        | Üç düğme 280pt'lik karta sığmıyordu; yazı 3 kata kadar büyüyordu                                                                                                        | Yazı en fazla 1,6 kat büyüyor, dar satırlar alt alta geçiyor, ölçü testi (ADR-046)                                      |

## 11. Bilinen kısıtlar

- **Şifre sıfırlama:** Bağlantı e-postayla gidiyor ama yeni şifre Supabase'in kendi sayfasında belirleniyor; uygulama içinde "yeni şifre" ekranı yok.
- **Resend alan adı doğrulanmadı:** E-posta yalnızca Resend hesabını açan adrese gider; başka aile üyesine giden e-posta 403 hatasıyla düşer. Panel uyarısı herkese çalışır.
- **iOS 64 bildirim sınırı:** Uzun ve çok saatli kürlerin son günleri ancak uygulama açılınca kurulur. Son bildirim "Uygulamayı açın" der; aile 48 saat kala uyarılır.
- **Push bildirimi yok:** Ücretsiz Apple hesabı push yetkisini imzalayamıyor (ADR-001); hatırlatmalar yereldir. Aileye anlık bildirim yerine panel ve e-posta kullanılır.
- **Android elle denenmedi:** Kod iki platformu da destekliyor ama bütün elle testler iOS'ta yapıldı. Kamera ve titreşim de gerçek telefonda ayrıca denenmedi.
- **Arka plan eşitlemesi simülatörde çalışmaz:** Gerçek telefonda uzun süreli deneme yapılmadı.
- **#3 uçak modu testi** ve uygulama kapalıyken bildirime dokunma elle denenmedi.
- **E-posta doğrulaması kapalı** (ADR-017, yalnızca prototip).
- **Sunucu görevi 6 saatten uzun durursa** o süreden eski uyarılar e-postayla gitmez; panelde son 24 saat görünür.
- **İngilizce sesli okumada** doz metni girildiği gibi (Türkçe) okunur.
- **Aile fotoğrafı değiştirince** yaşlının telefonundaki eski dosya kullanılmaz ama silinmez.
- **Yazı 1,6 kattan fazla büyümez;** kullanıcının girdiği çok uzun tek kelimelik ad en büyük boyda bölünebilir.
- Uygulama mağazalarda yayımlanmadı; geliştirme ve Release derlemesiyle kuruluyor.

## 12. Gelecek çalışmalar

| Çalışma                         | Açıklama                                                                                                                                                                                                                                                                                                  | İlgili karar     |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| Yapay zekâ ile ilaç bilgisi     | Kullanma talimatından dört kritik bilgi: unutursam ne yapmalıyım, aç/tok, dikkat edilecekler, hemen doktora başvurulacak belirtiler. Yapay zekâ yalnızca talimattaki cümleyi alıntılar, bulamazsa "bulunamadı" der, kullanıcı onaylamadan kaydedilmez. API anahtarı uygulamaya girmez (sunucu tarafında). | ADR-028, ADR-047 |
| Sağlık bilgilerim               | Yaş, cinsiyet, boy, kilo, kronik hastalıklar ve alerjiler; doktor raporuna ve aile paneline eklenebilir. Sağlık verisi olduğu için aynı rıza ve RLS kuralları geçerli olur.                                                                                                                               | ADR-021          |
| Android ve FCM push             | Android'de elle test; Firebase Cloud Messaging ile aileye anlık push bildirimi (iOS için ücretli Apple hesabıyla APNs).                                                                                                                                                                                   | ADR-001          |
| App Store ve Google Play yayını | Mağaza hesapları, imzalama, gizlilik bildirimi, EAS Build ile derleme.                                                                                                                                                                                                                                    | —                |
| "Telefona ulaşmadı" uyarısı     | Ailenin eklediği veya değiştirdiği ilaç yakının telefonuna uzun süre inmezse aileye uyarı (bugün yalnızca kartta "Henüz telefona ulaşmadı" yazıyor).                                                                                                                                                      | ADR-025          |
| Maestro ile uçtan uca test      | Kayıt, ilaç ekleme, doz onayı ve aile akışının gerçek uygulamada otomatik denenmesi.                                                                                                                                                                                                                      | ADR-019          |
| Uygulama içi şifre sıfırlama    | E-postadaki bağlantının uygulamayı açması (derin bağlantı) ve yeni şifrenin uygulamada belirlenmesi.                                                                                                                                                                                                      | ADR-018          |
| Resend alan adı doğrulaması     | Projeye ait alan adının doğrulanması; e-postanın bütün aile üyelerine gitmesi.                                                                                                                                                                                                                            | ADR-034          |
| WhatsApp bildirimi              | Kanal yapısına yeni bir kanal olarak eklenir.                                                                                                                                                                                                                                                             | ADR-029          |
