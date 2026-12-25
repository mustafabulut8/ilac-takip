# Kararlar (ADR)

Projede alınan teknik kararlar, ADR (Architecture Decision Record, mimari karar kaydı) biçiminde. Her kayıtta dört bölüm vardır:

- **Bağlam:** Kararı gerektiren durum ve gerekçe.
- **Karar:** Ne yapıldığı.
- **Sonuçlar:** Etkileri, bedeli ve riskleri.
- **Durum:** Kabul edildi, güncellendi veya yerini başka bir karara bıraktı.

Numaralar eski numaralarla aynıdır: "N. karar", ADR-0NN demektir. Yeni karar en sona, sıradaki numarayla eklenir; eski kayıt silinmez, durumu güncellenir.

| No      | Başlık                                                              | Durum                                                        |
| ------- | ------------------------------------------------------------------- | ------------------------------------------------------------ |
| ADR-001 | iOS Push Notifications yetkisi kaldırıldı                           | Kabul edildi                                                 |
| ADR-002 | Modüler ve OOP yapıya geçiş                                         | Kabul edildi; ADR-019 ve ADR-020 ile genişletildi            |
| ADR-003 | Yaşlı kullanıcı da ilaç ekleyebilir                                 | ADR-015 ile daraltıldı                                       |
| ADR-004 | 9 adımlı sihirbaz                                                   | Kabul edildi                                                 |
| ADR-005 | On ilaç formu ve yarım tablet                                       | Kabul edildi                                                 |
| ADR-006 | Kullanım sıklığı ve süresi                                          | Kabul edildi                                                 |
| ADR-007 | Üç sekmeli alt menü                                                 | Kabul edildi                                                 |
| ADR-008 | Uygulama tavsiye vermez                                             | Kabul edildi                                                 |
| ADR-009 | Özgün logo                                                          | Kabul edildi                                                 |
| ADR-010 | Arayüz ölçüleri ve renkleri                                         | Kabul edildi                                                 |
| ADR-011 | Başarı ve kaçırıldı renkleri                                        | Kabul edildi                                                 |
| ADR-012 | Veri modeli v2                                                      | Kabul edildi                                                 |
| ADR-013 | Hatırlatma planlaması ve erteleme                                   | Kabul edildi                                                 |
| ADR-014 | 1. tur ekran kararları                                              | Kabul edildi; iki satırı ADR-015 ve ADR-018 ile değişti      |
| ADR-015 | Üç rol                                                              | Kabul edildi                                                 |
| ADR-016 | Supabase anahtarları ve veri bölgesi                                | Kabul edildi                                                 |
| ADR-017 | Prototipte e-posta doğrulaması kapalı                               | Kabul edildi (yalnızca prototip)                             |
| ADR-018 | Hesap, oturum ve rol yönlendirmesi                                  | Kabul edildi                                                 |
| ADR-019 | SOLID, TDD ve otomatik kalite kuralları                             | Kabul edildi                                                 |
| ADR-020 | Repository, saf alan katmanı, sınır doğrulaması ve commit standardı | Kabul edildi                                                 |
| ADR-021 | Sağlık verisi için açık rıza (KVKK)                                 | Kabul edildi                                                 |
| ADR-022 | Bulut eşitleme ve outbox                                            | Kabul edildi                                                 |
| ADR-023 | Davet kodu ve aile bağlantısı                                       | Kabul edildi                                                 |
| ADR-024 | İlaç fotoğrafı deposu                                               | Kabul edildi                                                 |
| ADR-025 | Aile paneli ve telefonun durumu (`reminders_until`)                 | Kabul edildi                                                 |
| ADR-026 | Bildirim bütçesi (64 sınırı)                                        | Kabul edildi                                                 |
| ADR-027 | Hesaba özel yerel veri                                              | Kabul edildi                                                 |
| ADR-028 | Güvenilirlik ilkesi: tıbbi yorum yok                                | Kabul edildi                                                 |
| ADR-029 | WhatsApp bildirimi kapsam dışı                                      | Kabul edildi (gelecek çalışma)                               |
| ADR-030 | Doz zamanlaması, çok erken sorusu ve "Geri al"                      | Kabul edildi                                                 |
| ADR-031 | İkinci hatırlatma ve 60 bildirimlik bütçedeki yeri                  | Kabul edildi                                                 |
| ADR-032 | Doz atlama                                                          | Kabul edildi                                                 |
| ADR-033 | Sunucu görevi, kural paylaşımı ve saat dilimi                       | Kabul edildi                                                 |
| ADR-034 | Bildirim kanalları ve e-posta servisi                               | Kabul edildi                                                 |
| ADR-035 | Doktor için PDF uyum raporu                                         | Kabul edildi                                                 |
| ADR-036 | Silinen ilaçların arşivi                                            | Kabul edildi; ADR-012'nin "Silinen ilaç" satırını değiştirir |
| ADR-037 | Hesap silme                                                         | Kabul edildi                                                 |
| ADR-038 | Profil düzenleme ve telefonun saat dilimi                           | Kabul edildi                                                 |
| ADR-039 | Sesli bildirim                                                      | Kabul edildi                                                 |
| ADR-040 | Atlanan doz aileye bilgi olarak                                     | Kabul edildi                                                 |
| ADR-041 | Tahlillerim: veri, erişim ve çevrimdışı çalışma                     | Kabul edildi                                                 |
| ADR-042 | Tahlil dosyalarının boyutu, kotası ve temizliği                     | Kabul edildi                                                 |
| ADR-043 | Aile telefonunda tahlil dosyaları kalıcı tutulmaz                   | Kabul edildi                                                 |
| ADR-044 | Tek tarih alanı ve ortak tahlil formu                               | Kabul edildi                                                 |
| ADR-045 | Bildirim tercihleri: uyarı türü ve ilaç başına ayar                 | Kabul edildi                                                 |
| ADR-046 | Büyük yazıda kelime ortadan bölünmez                                | Kabul edildi                                                 |
| ADR-047 | Kod dondurması: yapay zekâ ile ilaç bilgisi gelecek çalışma         | Kabul edildi (gelecek çalışma)                               |
| ADR-048 | Arayüz metni yazım kuralı ve tek ad                                 | Kabul edildi                                                 |

## ADR-001: iOS Push Notifications yetkisi kaldırıldı

**Tarih:** 3 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

Ücretsiz Apple hesabı (Personal Team) push yetkisini imzalayamadığı için kaldırıldı. Bu yetki varken uygulama fiziksel iPhone'a kurulamıyor.

### Karar

`app.json` içinde `expo-notifications` plugin'ine `"enableRemoteNotifications": false` verildi. Böylece iOS projesine Push Notifications yetkisi (`aps-environment`) eklenmiyor.

**Neden özel plugin yazılmadı:** `expo-notifications`'ın kendi seçeneği aynı işi yapıyor. Plugin kaynağında bu seçeneğin tek etkisi `aps-environment`'ı eklememek.

### Sonuçlar

- İlaç hatırlatmaları **yerel bildirim** olduğu için çalışmaya devam eder. Yerel bildirimler bu yetkiye ihtiyaç duymaz.
- Sunucudan telefona uzaktan (push) bildirim gönderilemez.
- Ayar `app.json`'da olduğu için `npx expo prebuild --clean` sonrasında da kalıcıdır. `ios/` klasörüne elle dokunmak gerekmez.
- **Sonraki adım:** Aile bildirimleri Sprint 2'de e-posta ve uygulama içi bildirim olarak yapılacak. Push gerekirse ücretli Apple Developer hesabı alınır ve bu ayar `true` yapılır.

## ADR-002: Modüler ve OOP yapıya geçiş (refactor)

**Tarih:** 16 Kasım 2026 · **Durum:** Kabul edildi; ADR-019 ve ADR-020 ile genişletildi

### Bağlam

İş kuralı (doz durumu, stok, bildirim) React context'ine ve ekranlara dağılmıştı. Test edilemiyordu ve Supabase'e geçiş her dosyayı etkileyecekti.

### Karar

Kod; ekranlar, kancalar, durum (context), servis sınıfları, modeller, doğrulama, hata sınıfları ve saf fonksiyonlar olarak katmanlara ayrıldı. Başlangıç noktası `v0.1-sprint1` etiketinde, çalışma `refactor/moduler-yapi` dalında. Ayrıntılar: `docs/moduler-yapi.md`.

Alt kararlar:

| Konu                       | Karar                                                                                                                    | Gerekçe                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| Servislerin durumu         | Servisler durum tutmaz; mevcut listeyi alır, yenisini kaydedip döner. Durum React context'inde.                          | Tek doğruluk kaynağı olur; servis ile ekran arasında senkron sorunu çıkmaz, servisler kolay test edilir.                        |
| Depolama soyutlaması       | Alan düzeyinde `IStorage` (load/save) ve onun altında `KeyValueStore`                                                    | Supabase sınıfı `IStorage`'ı uygular; testte bellekteki sahte depo verilir.                                                     |
| Bağımlılıkların kurulması  | Tek yer: `services/index.ts`                                                                                             | Hangi sınıfın hangi bağımlılıkla çalıştığı tek dosyada görülür.                                                                 |
| Sürüm numarası             | Yeni `schemaVersion` anahtarı; mevcut `medications` ve `doseLogs` anahtarları ve alan adları değişmedi                   | Telefondaki ilaçlar kaybolmasın; eski sürüm de yeni veriyi okuyabilsin.                                                         |
| Göç sonucu                 | Diske yazılır (form: "tablet" eklenir)                                                                                   | Gerçek bir göç örneği olur; eski sürüm ek alanı yok sayar.                                                                      |
| Bozuk kayıtlı veri         | Ham hali `<anahtar>.yedek-<zaman>` anahtarına kopyalanır, uygulama sağlam kayıtlarla devam eder, ana ekranda uyarı çıkar | Uygulama kullanılabilir kalır ve yeni kayıt bozuk veriyi yok etmez.                                                             |
| Depolama hiç okunamazsa    | Uyarı gösterilir, yazma kapatılır                                                                                        | Bilinmeyen verinin üzerine yazılmaz.                                                                                            |
| İlaç formları              | Soyut `MedicationForm`; `Tablet` ve `UncountableForm` üzerinden `Syrup`, `Drops`, `Cream`                                | Onay metni ve stok kuralı forma göre değişir; ekranda `if/switch` gerekmez. Arayüzde form seçimi henüz yok; tüm ilaçlar Tablet. |
| Sayılamayan formlarda stok | Doz onayı stoğu düşürmez                                                                                                 | `ilerleme.md`'deki "Bitmek üzere" planıyla uyumlu.                                                                              |
| Doğrulama                  | Ekranda alan alan (`validateMedicationDraft`), serviste ikinci kez (`assertValidNewMedication`)                          | Ekran dışından gelen veri de denetlenir.                                                                                        |
| Stok girdisi               | Yalnızca rakam kabul edilir (`parseStock`)                                                                               | Önceki `Number()` kontrolü "1e2" gibi girdileri kabul ediyordu. Sayı klavyesinde bu karakterler zaten yok.                      |
| Hata mesajları             | `AppError.userMessage` Türkçe, `message` teknik                                                                          | Kullanıcıya teknik metin gösterilmez.                                                                                           |
| Kayıt (log)                | Tüm kayıtlar `utils/logger.ts` üzerinden                                                                                 | İleride uzak bir servise bağlanabilir.                                                                                          |
| ErrorBoundary              | Kendi sınıf bileşenimiz, kökte                                                                                           | Türkçe mesaj ve "Yeniden dene"; açılış ekranı açık kalmaz.                                                                      |
| Prettier stili             | Mevcut stil: tek tırnak, 100 karakter, `bracketSameLine`                                                                 | Biçimlendirme commit'i küçük kaldı.                                                                                             |
| ESLint `import/namespace`  | Kapatıldı                                                                                                                | expo-notifications enum'larında yanlış alarm veriyordu; tip kontrolünü zaten TypeScript yapıyor.                                |
| Test ortamı                | `jest-expo` ön ayarı; `tsconfig`'e `types: ["jest"]`                                                                     | TypeScript 6 test türlerini kendiliğinden eklemiyor.                                                                            |
| Kapsam ölçümü              | services, models, validation, utils, errors                                                                              | Ekranlar, bildirim, kamera ve titreşim yalnızca gerçek telefonda doğrulanabiliyor.                                              |
| Silme ve güncelleme        | `MedicationService.update/remove` yazıldı ve test edildi, arayüzü yok                                                    | Sonraki iş için hazır; görünüm değişmesin diye ekran eklenmedi.                                                                 |
| Kullanılmayan paketler     | Silinmedi, `moduler-yapi.md`'de listelendi                                                                               | Çoğu `expo-router`'ın dolaylı bağımlılığı; kaldırmak ayrı bir iş.                                                               |
| Claude API anahtarı        | Uygulamaya hiç girmez; yalnızca Supabase Edge Function'da sunucu sırrı                                                   | `EXPO_PUBLIC_` değişkenleri uygulama paketinden okunabilir.                                                                     |

### Sonuçlar

- Uygulamanın görünümü ve davranışı değişmedi.
- İş kuralları servis sınıflarında toplandı ve test edilebilir oldu.
- **Sonradan değişenler:**
  - Depolama soyutlaması `IStorage` yerine `MedicationRepository` ve `DoseLogRepository` oldu (ADR-020).
  - Kapsam ölçümüne kancalar ve durum da katıldı (ADR-019).
  - Kullanılmayan paketler kaldırıldı (ADR-019).

## ADR-003: Yaşlı kullanıcı da ilaç ekleyebilir, aile eşleşmesi isteğe bağlıdır

**Tarih:** 22 Kasım 2026 · **Durum:** ADR-015 ile daraltıldı (25 Kasım 2026)

### Bağlam

Ailesi olmayan veya eşleşmek istemeyen kullanıcı da uygulamadan yararlanabilmeli. Temel hatırlatma hesap ve internet olmadan çalışmaya devam eder.

### Karar

İlaç eklemek için aile üyesi gerekmez; yaşlı kullanıcı kendi ilacını ekleyebilir. Aile eşleşmesi isteğe bağlıdır.

### Sonuçlar

- Eşleşmeye bağlı özellikler (aile bildirimi, aile paneli) eşleşme yoksa kapalıdır; hatırlatma, onay ve geçmiş bundan etkilenmez.
- **Güncelleme (25 Kasım 2026):** 15. kararla daraltıldı. Bu karar Standart mod için geçerlidir; Sade modda ilaçları aile ekler.

## ADR-004: İlaç ekleme 9 adımlı sihirbazla yapılır

**Tarih:** 22 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

Uzun formda kaydırma ve aynı anda çok alan var. Sihirbazda her adımda tek karar verilir; bu, "ekran başına tek ana eylem" ilkesine uyar ve forma göre değişen soruları (ör. şurup, damla) göstermeyi kolaylaştırır.

### Karar

Tek uzun form yerine 9 adımlı sihirbaz kullanılır.

### Sonuçlar

**Bedeli:** Dokunuş sayısı artar; yarıda kalan girişin ve geri dönüşün ele alınması gerekir.

## ADR-005: On ilaç formu ve yarım tablet desteği

**Tarih:** 22 Kasım 2026 · **Durum:** Kabul edildi (23 Kasım 2026'da düzeltildi)

### Bağlam

Tek "Aldım" metni krem veya damla için yanlış kalıyordu. Formun davranışı `MedicationForm` alt sınıflarında olduğu için yeni form eklemek ekranları değiştirmez.

### Karar

Desteklenecek formlar aşağıdaki on tanedir. Sayılan formlarda stok adetle izlenir; sayılmayanlarda "Bitmek üzere" butonu kullanılır. Tablette yarım doz desteklenir.

| Form           | Doz birimi                            | Onay metni  | Stok           |
| -------------- | ------------------------------------- | ----------- | -------------- |
| Tablet         | adet (yarım olabilir)                 | Aldım       | Sayılan        |
| Kapsül         | adet                                  | Aldım       | Sayılan        |
| Şurup          | ölçek, tatlı kaşığı, yemek kaşığı, ml | İçtim       | "Bitmek üzere" |
| Damla          | damla                                 | Damlattım   | "Bitmek üzere" |
| Krem / Merhem  | ince tabaka                           | Sürdüm      | "Bitmek üzere" |
| Sprey          | puf                                   | Kullandım   | Sayılan (puf)  |
| İğne           | ünite                                 | Yaptım      | "Bitmek üzere" |
| Saşe / Toz     | adet                                  | İçtim       | Sayılan        |
| Bant / Flaster | adet                                  | Yapıştırdım | Sayılan        |
| Diğer          | serbest metin                         | Kullandım   | "Bitmek üzere" |

**Düzeltme (23 Kasım 2026):** Şurup birimleri Stitch'teki gibi oldu, "Saşe / Efervesan" adı "Saşe / Toz" oldu, spreyin sayıldığı kesinleşti. Taslak değer kalmadı.

### Sonuçlar

- On formun hepsi kodda. `stockAfterDose` doz miktarını alır ve 0,5 adımlı stoğu korur.
- Kayıtlı alan adları değişmedi; yeni alanlar v2 göçüyle eklendi (12. karar).

## ADR-006: Kullanım sıklığı ve süresi eklenir

**Tarih:** 22 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

Antibiyotik gibi süreli ve haftada birkaç gün alınan ilaçlar şu anki her gün modeliyle doğru hatırlatılamaz. "Gerektiğinde" ilaçların saati olmadığı için hatırlatma ve "kaçırıldı" hesabı anlamsız kalır.

### Karar

Sıklık "her gün" veya "haftanın belirli günleri", süre "sürekli" veya "belirli gün sayısı" olur. "Gerektiğinde" kullanılan ilaçlar kapsam dışıdır.

### Sonuçlar

- `DoseService.getTodayDoses`, bildirim planlama ve veri modeli değişir. Sıklık veya süresi olmayan eski kayıtlar "her gün, sürekli" sayılır.
- Hesap ADR-019'da `DoseCalculator.getTodayDoses`'a taşındı.

## ADR-007: Alt menü üç sekmelidir, Ayarlar profil ikonundadır

**Tarih:** 22 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

Günlük kullanılan üç ekran tek dokunuşta kalmalı. Az kullanılan Ayarlar menüde yer kaplamamalı ve yanlışlıkla açılmamalı.

### Karar

Alt menü: Bugün, İlaçlarım, Geçmiş. Ayarlar profil ikonundan açılır.

### Sonuçlar

Expo Router'da tek `Stack` yerine sekmeli düzen gerekir.

### Güncelleme (6 Aralık 2026, 5. parça)

Standart modda dördüncü sekme "Tahlillerim" eklendi (Bugün, İlaçlarım, Geçmiş, Tahlillerim; ADR-041, 3. karar). Dört sekmenin dokunma alanı en az 48pt ve yazısı en az 16pt'dir; bunu dokunma alanı testi denetler. Sade modda sekme yoktur; Tahlillerim ana ekranın altındaki ince çerçeveli ikincil düğmeyle açılır, "Aldım"la yarışmaz.

## ADR-008: Uygulama tavsiye vermez

**Tarih:** 22 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

Uygulama hatırlatma ve bilgilendirme içindir; hekim veya eczacının yerini almaz. Yanlış tavsiye yaşlı kullanıcıya zarar verebilir. Stitch'in tasarıma eklediği kartlar proje kapsamında da yoktur.

### Karar

Uygulama sağlık tavsiyesi vermez. Stitch'in tasarıma eklediği sağlık tavsiyesi, eczane ve telefon kartları bilinçli olarak kaldırıldı.

### Sonuçlar

Yapay zekâ ile hazırlanan ilaç bilgisi yalnızca prospektüsün sadeleştirilmiş hâlidir; tanı, doz veya tedavi önermez.

## ADR-009: Logo özgün çizimdir

**Tarih:** 22 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

Logo, uygulamanın ne yaptığını anlatmalı ve hazır görsellerin lisans sorununu taşımamalı.

### Karar

Logo kapsül, onay rozeti ve ilerleme yayından oluşur; özgün çizimdir.

### Sonuçlar

Kapsül ilacı, rozet onaylanan dozu, yay günün ilerlemesini anlatır. Özgün olduğu için hazır görsellerin lisans sorunu yoktur.

## ADR-010: Arayüz ölçüleri ve renkleri kesinleşti

**Tarih:** 23 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

- Stitch ekranları arasında ölçü ve renk farkları vardı.
- Hoca butonları çok büyük buldu; 56 ve 18 ölçüleri hâlâ okunur ve kolay basılır.
- `#3FA89A` üzerinde beyaz yazı 2,89:1'de kalıyor, `#0F6E6E` üzerinde 6,04:1 oluyor.
- Stitch'in amberi ve açık grisi 4,5:1 sınırının altındaydı.

### Karar

Stitch ekranları arasındaki farklar tek değerde toplandı.

| Konu                 | Değer                                                    |
| -------------------- | -------------------------------------------------------- |
| Ana buton            | `#0F6E6E` zemin, beyaz yazı; her ekranda aynı            |
| Vurgu `#3FA89A`      | Yalnızca ilerleme halkası, seçili çerçeve, etiket zemini |
| Zemin / kart         | `#F7F7F5` / `#FFFFFF`                                    |
| Köşe                 | Kart 20, buton 16, etiket tam yuvarlak                   |
| Gölge                | Stitch'teki değerler                                     |
| Yazı                 | Gövde 18, en küçük 16, başlık 30                         |
| Dokunma              | Ana buton 56, diğerleri en az 48                         |
| Amber / ikincil yazı | `#8D5100` / `#3D4947`                                    |

### Sonuçlar

- Yeni renkler bütün zeminlerde 4,5:1 sınırını geçiyor.
- `CLAUDE.md`'deki 22-24pt ve 64px kuralı kalktı.
- `theme.ts` güncellendi; `theme.test.ts` kontrastı ve ölçüleri denetler.
- 48pt dokunma alanı ADR-020'den beri `touch-targets` testiyle de denetleniyor.

## ADR-011: Başarı ve kaçırıldı renkleri Stitch'teki gibi

**Tarih:** 23 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

Stitch'teki başarı ve kaçırıldı renklerinin kontrast sınırını geçip geçmediği bilinmiyordu; Stitch ile yazılı kararların hangisinin geçerli olduğu da belirsizdi.

### Karar

Başarı `#2E7D32`, kaçırıldı `#C62828`. Stitch ile yazılı kararlar çelişirse kararlar geçerlidir; diğer her şeyde Stitch'in görünümü esas alınır.

### Sonuçlar

İkisi de beyaz yazıyla, beyaz kart ve `#F7F7F5` zeminde 4,5:1 sınırını geçiyor (5,13 ve 5,62:1 beyazda). Etiket zeminleriyle birlikte `theme.test.ts` denetliyor.

## ADR-012: Veri modeli v2

**Tarih:** 23 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

Sıklık, süre, yarım doz ve formlar (ADR-005, ADR-006) yeni alanlar gerektiriyordu. Telefondaki eski kayıtların kaybolmaması gerekiyordu.

### Karar

İlaca `amount`, `unit`, `location`, `mealTiming`, `schedule`, `duration`, `startDate`, `lowStockThreshold`, `markedLow` ve `pastPlans` alanları eklendi (`schemaVersion` 2). Eski anahtar ve alan adları değişmedi.

| Konu                   | Karar                                                            | Gerekçe                                                                                                                    |
| ---------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Eski kayıtlar          | 1 adet, her gün, sürekli, "aç veya tok", sınır 5                 | Davranışları değişmez; göç kayıtta olan hiçbir alanın üzerine yazmaz.                                                      |
| `dose` metni           | Korundu; yeni alanlardan üretilip yazılır                        | Eski kayıtların serbest metni ("500 mg") kaybolmaz. Düzenlemede kullanıcı yeni doz seçene kadar aynı kalır.                |
| `pastPlans`            | Saat, sıklık veya süre değişince eski plan bitiş anıyla saklanır | Saklanmasaydı bugünkü değişiklik geçmiş günleri de değiştirir, alınmış günler "kaçırıldı" görünürdü.                       |
| Süre başlangıcı        | İlk dozun günü                                                   | Akşam eklenen 7 günlük ilaç ilk gününü kaybetmez. Süren kür uzatılırsa başlangıç aynı kalır, biten kür yeniden başlar.     |
| Bozuk sıklık veya süre | "Her gün, sürekli" sayılır                                       | Hatırlatma sessizce kaybolmasın.                                                                                           |
| Düşük stok sınırı      | Varsayılan 5; kapalıysa `null`                                   | #12. Sprey için sınır da puf sayısıdır.                                                                                    |
| "Aç veya tok"          | Kartlarda yazılmaz                                               | Eski kayıtlarda bu bilgi hiç sorulmadı; verilmemiş bilgi gösterilmez.                                                      |
| Fotoğraf               | İsteğe bağlı oldu                                                | Stitch'te "Fotoğrafsız devam et" var. Fotoğraf yoksa form ikonu görünür.                                                   |
| Fotoğraf değişikliği   | Yeni dosya adıyla yazılır, eskisi ancak kayıttan sonra silinir   | Aynı ad ekranda eski görseli bırakırdı; kayıt başarısızsa fotoğraf kaybolmaz.                                              |
| Düzenleme              | Yalnızca değişen alanlar kaydedilir                              | Düzenleme açıkken doz onaylanırsa düşen stok ezilmez.                                                                      |
| Silinen ilaç           | Doz onayları silinmez ama Geçmiş'te görünmez                     | Onay kaydında ilaç adı yok. Geçmişte gösterilmesi istenirse ayrıca ele alınır. **ADR-036 ile değişti:** Geçmiş'te görünür. |

### Sonuçlar

- Eski kayıtların davranışı değişmedi; göç kayıtta olan hiçbir alanın üzerine yazmaz.
- Geçmiş günler plan değişikliğinden etkilenmez.
- Bozuk alanlar ADR-020'den beri zod şemalarıyla güvenli varsayılana döner.

## ADR-013: Hatırlatma planlaması ve erteleme

**Tarih:** 23 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

Sıklık ve süre (ADR-006) farklı bildirim türleri gerektiriyordu. iOS en fazla 64 bekleyen bildirim tutuyor ve kullanıcı dozu 10 dakika erteleyebilmeli.

### Karar

| Konu             | Karar                                                                                            | Gerekçe                                                                                                                      |
| ---------------- | ------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| Sürekli, her gün | `ilacId-saat`, günlük tetikleyici                                                                | Eski kimlikle aynı; kurulu hatırlatmalar bozulmaz.                                                                           |
| Haftanın günleri | `ilacId-saat-gN`, haftalık tetikleyici                                                           | expo-notifications'ta 1 = Pazar, kodda 0 = Pazar; çeviri tek yerde.                                                          |
| Süreli ilaç      | `ilacId-saat-tarih`, gün gün tek seferlik                                                        | Tekrarlanan bildirim, uygulama açılmazsa süre bitince susmaz.                                                                |
| iOS 64 sınırı    | Toplam 60 ile sınırlı, en yakın günler önce; kalanı açılışta ve uygulama öne gelince eşitlemeyle | Tekrarlanan bildirimler hiç kırpılmaz. Uzun süre hiç açılmayan uygulamada çok saatli uzun kürün son günleri eksik kalabilir. |
| Erteleme         | `ertele-` önekli, 10 dakika sonra tek bildirim                                                   | Kimlik doza bağlı olduğu için yeniden ertelemede çoğalmaz. Eşitleme silmez; doz onaylanınca veya ilaç silinince iptal olur.  |
| Gece yarısı      | Ertelenen bildirim dozun gününü taşır                                                            | 23:55 dozu 00:05'te açılsa da doğru güne yazılır.                                                                            |
| Doz durumu       | Erteleme durumu değiştirmez                                                                      | 30 dakika kuralı aynı kalır.                                                                                                 |
| İzin kapalıysa   | Erteleme Türkçe hata verir                                                                       | iOS izin yokken planlamayı reddediyor; "Ertelendi" demek yanıltıcı olurdu.                                                   |

### Sonuçlar

- Uzun süre hiç açılmayan uygulamada çok saatli uzun kürün son günleri eksik kalabilir.
- Hangi bildirimin kurulacağını ADR-019'dan beri saf `ReminderPlanner` hesaplar, `NotificationService` kurar.

## ADR-014: 1. tur ekranlarında alınan kararlar

**Tarih:** 23 Kasım 2026 · **Durum:** Kabul edildi. "Selamlama" ve "Hesabı sil, Çıkış" satırları ADR-015 ve ADR-018 ile değişti.

### Bağlam

1. tur ekranları çizilirken Stitch tasarımında karşılığı olmayan veya yaşlı kullanıcı için değiştirilmesi gereken ayrıntılar çıktı.

### Karar

| Konu                     | Karar                                               | Gerekçe                                                                                                   |
| ------------------------ | --------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Alt menü                 | `expo-router/js-tabs`                               | Stitch'teki 80pt yükseklik ve 16pt etiket ölçüsü verilebiliyor. Etiket büyütülmez; aksi hâlde menü taşar. |
| Selamlama                | Yalnızca "Günaydın / İyi günler / İyi akşamlar"     | Kullanıcı adı henüz kayıtlı değil (2. tur); uydurma ad gösterilmez.                                       |
| Gece saatleri (00-05)    | Akşam & Gece grubunda                               | Planda üç grup var.                                                                                       |
| Başarı başlığı           | Formdan gelir ("Sürdünüz, teşekkürler!")            | "İlacınızı aldınız" krem veya damlada yanlış kalır.                                                       |
| Övgü metni               | Yalnızca bütün dozlar alınınca                      | Kaçırılan doz varken "harika" denmez.                                                                     |
| İlaç bilgisi             | Düğme "Yakında" bilgisi gösterir                    | 3. turda yapılacak.                                                                                       |
| ⋮ menüsü                 | Yerine doğrudan sil düğmesi (onaylı)                | Tek eylem için gizli menü yaşlı kullanıcıya gereksiz adım.                                                |
| Düzenleme                | Aynı sihirbaz özet adımından açılır                 | Tek alan için dokuz adım geçilmez; her satırda "Düzenle" var.                                             |
| "Devam" düğmesi          | Eksik adımda da basılır, neyin eksik olduğu yazılır | Soluk düğme nedenini söylemez ve kontrastı düşer.                                                         |
| Seçili kart              | `#9EEDED` zemin, `#3FA89A` çerçeve, onay işareti    | Her adımda aynı; seçim yalnızca renkle anlatılmaz.                                                        |
| Geçmiş günleri           | Renge ek olarak ✓ − ✕ işareti                       | Renk körlüğü.                                                                                             |
| Sonucu belli olmayan gün | Nötr gri                                            | Gün bitmeden "hiçbiri alınmadı" denmez. Uyum = alınan / (alınan + kaçırılan).                             |
| Test bildirimi           | Ayarlar'ın altında, yalnızca `__DEV__`              | Son kullanıcı görmez.                                                                                     |
| Hesabı sil, Çıkış        | Pasif, "Yakında"                                    | Hiçbir veri silinmez.                                                                                     |
| İlerleme halkası         | İki yarım halka, SVG paketi yok                     | Yeni yerel paket eklemeden, yeniden derlemeden çalışır.                                                   |
| İkonlar                  | `expo-symbols`                                      | Zaten kurulu.                                                                                             |
| Yazı tipi                | `@expo-google-fonts/inter`, dört kalınlık           | Stitch Inter kullanıyor; yalnızca JavaScript varlığı, yeniden derleme istemez.                            |
| Yazı tipi yüklenirken    | Kök düzen ekran çizmez, açılış ekranı durur         | Önce çizilen metinler kalınlığı sonradan almıyordu.                                                       |

### Sonuçlar

- Ekranlar tasarıma yakın kaldı; yeni yerel paket eklenmediği için yeniden derleme gerekmedi.
- Hesap gelince (ADR-018):
  - Selamlama kullanıcının adını içeriyor;
  - Ayarlar'da hesap bilgisi ve çıkış var.

## ADR-015: Üç rol: Sade mod, Standart mod ve Aile paneli

**Tarih:** 25 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

Teknolojiyle arası iyi olmayan yaşlı kullanıcı için dokuz adımlı sihirbaz bile yük olabilir; ilaç girişini aileye bırakmak hata payını düşürür. Kendi ilacını yönetebilen kullanıcı ise aileye bağlı olmadan Standart modda kullanmaya devam eder, bu yüzden 3. karar o mod için geçerli kalır.

### Karar

Hocanın 1. tur sunumundan sonra onaylanan yapıya göre uygulamada üç rol olacak:

| Rol          | Kim kullanır                        | İlacı kim ekler                                   |
| ------------ | ----------------------------------- | ------------------------------------------------- |
| Sade mod     | Yaşlı kullanıcı                     | Aile, Aile panelinden                             |
| Standart mod | Kendi ilacını yönetebilen kullanıcı | Kullanıcının kendisi (3. karar)                   |
| Aile paneli  | Aile üyesi                          | Bağlı olduğu Sade mod kullanıcısı için aile üyesi |

- Hem Sade hem Standart mod kullanıcısı **davet koduyla** aileye bağlanabilir.
- Sade modda kullanıcı ilaç eklemez; hatırlatma, onay ve geçmiş ekranlarını kullanır.

### Sonuçlar

- 2. turda (Supabase) hesap, rol ve davet kodu eşleşmesi gerekir.
- Sade modda ilaç ekleme ve düzenleme düğmeleri gizlenir; aynı sihirbaz Aile panelinde kullanılır.
- 14. karardaki "Selamlama" ve "Hesabı sil, Çıkış" satırları hesap gelince değişecek: Bugün ekranı kullanıcıyı adıyla selamlar, Ayarlar'da hesap bilgisi ve çıkış yer alır.

## ADR-016: Supabase anahtarları ve veri bölgesi

**Tarih:** 26 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

`EXPO_PUBLIC_` ile başlayan değişkenler uygulama paketine gömülür ve paketten okunabilir. Bu yüzden pakete yalnızca açık olması sakıncasız anahtar konur; erişimi anahtar değil, her tablodaki RLS kuralları sınırlar. Secret anahtar RLS'yi atladığı için yalnızca sunucu tarafında (Edge Function sırrı) kullanılabilir.

### Karar

- Uygulamada yalnızca publishable anahtar bulunur. Bu anahtar herkese açık olabilir; veriyi RLS (satır düzeyinde güvenlik) korur. Secret (`service_role`) anahtar uygulamaya ve depoya asla girmez.
- Supabase projesi AB – İrlanda (eu-west-1) bölgesinde, ücretsiz planda; RLS yeni tablolarda otomatik açık.
- Adres ve anahtar `app/.env` dosyasındadır ve commit edilmez. Depoda yalnızca boş değerli `app/.env.example` bulunur. Değerler kodda yalnızca `src/config.ts` içinde okunur.

**KVKK notu:** Prototipte test verisi kullanıldığı için sunucu AB'dedir. Gerçek kullanımda veriler Türkiye'de barındırılmalı ya da KVKK 9. madde uyarınca standart sözleşme yapılıp Kurum'a bildirilmelidir.

### Sonuçlar

- Her yeni tabloya RLS kuralı yazılmadan veri açılmaz; 2. turda tablolar kurulurken kurallar da birlikte yazılır ve test edilir.
- **Bilinen sınırlılık (Supabase Security Advisor):** Sızdırılmış şifre denetimi (Leaked Password Protection) ücretli planda sunulduğundan prototipte kapalıdır; gerçek kullanımda açılmalıdır. Performance Advisor'da uyarı yoktur.
- **Bilinen sınırlılık (27 Kasım 2026, 2. parça):** Security Advisor dört fonksiyon için de uyarı verir: `create_invite_code`, `redeem_invite_code`, `grant_health_consent`, `withdraw_health_consent`. Bunlar uygulamanın bilerek çağırdığı fonksiyonlardır.
  - Tablolara RLS'yi aşarak yazmaları gerekir. Örneğin bağlantıyı yalnızca kod doğruysa eklerler, rıza geri alınınca kişinin bütün verisini silerler. Bu yüzden `security definer`'dırlar.
  - Her biri önce `auth.uid()` ile kimin çağırdığını ve rolünü denetler.
  - Yalnızca oturum açmış kullanıcı (`authenticated`) çağırabilir; `anon` ve `public`'ten yetki kaldırıldı. RLS testi bunu denetler.
  - RLS kurallarının kullandığı yardımcı fonksiyonlar API'nin görmediği `private` şemasındadır (`20261127090000_advisor_fixes.sql`); onlar için uyarı yoktur. Performance Advisor'da uyarı yoktur.

## ADR-017: Prototipte e-posta doğrulaması kapalı

**Tarih:** 26 Kasım 2026 · **Durum:** Kabul edildi (yalnızca prototip için)

### Bağlam

- Yaşlı kullanıcının kayıt sırasında e-postasına gidip bağlantıya basması zor ve akışı yarıda bırakır.
- Ücretsiz planda Supabase'in e-posta gönderme sınırı çok düşüktür (saatte birkaç e-posta); testte kayıtlar takılırdı.
- Prototipte test verisi kullanılıyor (16. karar).

### Karar

Supabase'de "Confirm email" kapalıdır. Kayıt olan kullanıcı e-postasını doğrulamadan hemen oturum açar.

### Sonuçlar

**Riskler ve gerçek kullanımda yapılacaklar:** Başkasının e-postasıyla hesap açılabilir ve yanlış yazılan e-posta fark edilmez. Gerçek kullanımda doğrulama açılmalı, kendi SMTP sunucusu bağlanmalı ve kayıt ekranına "E-postanızı doğrulayın" adımı eklenmelidir. `AuthService.signUp`, oturum açılmazsa (doğrulama açıksa böyle olur) kullanıcıya "Lütfen giriş yapmayı deneyin" der; uygulama çökmez.

## ADR-018: Hesap, oturum ve rol yönlendirmesi

**Tarih:** 26 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

Üç rol (ADR-015) için hesap, oturum ve role göre açılan ana ekran gerekiyordu. Yaşlı kullanıcı internetsiz açtığında da kendi ekranını görmeliydi.

### Karar

- **Profil tablosu:** `profiles` (ad, rol). Satırı kayıt sırasında veritabanındaki tetikleyici, kayıtta gönderilen ad ve rolden oluşturur; uygulama profil eklemez. RLS ile kullanıcı yalnızca kendi satırını okur ve yalnızca ad ile rolü değiştirebilir.
- **Oturum:** Supabase istemcisi oturumu AsyncStorage'da saklar ve uygulama öndeyken yeniler. Çıkış yalnızca o telefondaki oturumu kapatır (`scope: 'local'`).
- **Profilin cihazdaki kopyası:** Profil `profile` anahtarıyla AsyncStorage'a da yazılır. İnternet yokken aynı kullanıcının kopyası kullanılır; böylece yaşlı kullanıcı internetsiz açtığında da kendi ana ekranını görür. Çıkışta kopya silinir.
- **Yönlendirme:** Ana ekranı saf `homeRouteOf` fonksiyonu seçer (oturum yok → rol seçimi; sade → Sade ana ekran; standart → Bugün; aile → Aile ekranı; yeni kayıt → önce Bildirim İzni). Ekranlar Expo Router'ın `Stack.Protected` gruplarıyla korunur; giriş, çıkış ve rol değişince yönlendirme kendiliğinden olur.
- **Şifre:** Uygulamada en az 8 karakter istenir (sunucuda en az 6). Hata mesajları `AuthError` ile Türkçeye çevrilir: yanlış şifre, kayıtlı e-posta, zayıf şifre, internet yok, çok fazla deneme.
- **Şifremi unuttum:** Adresin kayıtlı olup olmadığı söylenmez; başkasının hesabı böyle sorgulanamaz.
- **Kod adları:** Proje kuralı gereği kod İngilizcedir. İstenen metotlar: `kayitOl` → `signUp`, `girisYap` → `signIn`, `cikisYap` → `signOut`, `sifreSifirla` → `resetPassword`, `mevcutProfil` → `currentProfile`. Veritabanı sütunları Türkçedir (`ad`, `rol`, `olusturma_zamani`); servis bunları `name`, `role`, `createdAt` alanlarına çevirir.

**Sade mod ana ekranı:** Tek bir doz gösterilir (`DoseService.focusDose`; ADR-019'dan beri `DoseCalculator.focusDose`): saati gelmiş ama alınmamış en son doz, yoksa sıradaki doz. Yeni bir dozun saati gelince önceki kaçırılan doz ekrandan çekilir; Geçmiş'te kaçırıldı olarak kalır. İlerleme yüzdesiz yazılır ("Bugün 1 / 3 ilaç alındı"), en küçük yazı 20pt.

### Sonuçlar

- **Ertelenenler:** Uygulama içi yeni şifre ekranı, hesap silme (sunucu tarafında yapılmalı), "Bu dozu atla" ve profil düzenleme.
- **ADR-020 ile eklenen:** Gece yarısından sonra dünün hâlâ alınabilen dozu da Sade ana ekranda gösterilebilir. Saat, dozun kendi gününe göre karşılaştırılır.

## ADR-019: SOLID, TDD ve otomatik kalite kuralları

**Tarih:** 26 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

Bitirme projesinin savunmasında tasarım ilkelerinin yalnızca anlatılmaması, ölçülüp korunması isteniyor. Ölçümler ve önce/sonra karşılaştırması `docs/kalite-raporu.md`'dedir.

### Karar

- **Geliştirme yöntemi TDD'dir** (CLAUDE.md, "Geliştirme yöntemi: TDD"):
  - Yeni özellikte önce başarısız test yazılır.
  - Hata düzeltmede önce `test: … (kırmızı)`, sonra `fix: …` commit'i atılır.
  - Yeniden düzenlemeden önce mevcut davranışı kilitleyen karakterizasyon testi yazılır.
- **Bağımlılıklar constructor ile verilir ve yalnızca `src/services/index.ts`'de kurulur.** Saat (`Clock`), depolama, bildirim, fotoğraf ve Supabase istemcisi servislerin içinde varsayılanla oluşturulmaz.
- **Arayüz yalnızca ikinci uygulaması olan yere eklenir** (test sahtesi de sayılır). Tek uygulamalı saf sınıflar (`DoseCalculator`, `HistoryService`, `ReminderPlanner`) arayüzsüz kalır. Böylece gereksiz soyutlama yapılmaz.
- **Sınıflar tek iş yapar:**
  - `DoseService` → `DoseCalculator` (hesap), `HistoryService` (Geçmiş), `DoseService` (onay);
  - `NotificationService` → `ReminderPlanner` (plan);
  - `AuthService` → `ProfileRepository` (sorgu), `ProfileCache` (cihazdaki kopya), `auth-errors.ts` (hata tablosu).
- **Kurallar araçla denetlenir:** `npm run kontrol` = tsc (`strict`, `noUncheckedIndexedAccess`) + ESLint (karmaşıklık ≤ 10, `any` yasak) + dependency-cruiser (katmanlar, döngü) + knip (kullanılmayan kod) + kapsam eşikli Jest.
  - Mantık katmanları ve kancalar: %90 satır, %85 dal.
  - Genel: %80 satır.
  - GitHub Actions aynı komutu çalıştırır; commit öncesi husky ve lint-staged değişen dosyaları denetler.
- **Arayüz katmanı doğrulamayı bilmez:** Taslak tipi ve form sınırları (`MedicationDraft`, `MAX_STOCK`, `DURATION_DAYS`, `SignUpField`) modellere taşındı. Sihirbaz bilgisi (`isComplete`, `WizardStepId`) kanca üzerinden verilir. Tek istisna kök düzendir; context sağlayıcılarını o kurar.
- **Testler `Europe/Berlin` saat diliminde çalışır.** Türkiye yaz saati uygulamadığı halde geçiş günleri de denenebilsin ve sonuç makineye göre değişmesin diye seçildi.

### Sonuçlar

- 11 SOLID ihlali ve 11 katman ihlali giderildi.
- En yüksek karmaşıklık 21'den 10'a indi.
- Test sayısı 303'ten 495'e çıktı.
- TDD ile üç hata bulunup düzeltildi.

## ADR-020: Repository, saf alan katmanı, sınır doğrulaması ve commit standardı

**Tarih:** 26 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

- 2. parçada ilaç verisi Supabase'e taşınacak. Servislerin bugünkü depolamaya (`IStorage`, iki listeyi birden yazan metotlar) bağlı olması bu geçişi zorlaştırıyordu.
- Hatırlatma planlayıcısı bildirim kütüphanesinin tiplerini kullanıyordu; iş kuralı platforma bağlıydı.
- Cihazdan okunan veri elle yazılmış denetimlerle, sunucudan gelen veri ise tip zorlamasıyla okunuyordu.
- Commit mesajlarının biçimi denetlenmiyordu.
- Dokunma alanı ve erişilebilirlik etiketleri elle kontrol ediliyordu.

### Karar

- **Repository deseni:** `MedicationRepository` (`load`, `add`, `update`, `remove`) ve `DoseLogRepository` (`load`, `recordDose`) arayüzleri `services/repositories.ts`'dedir.
  - Arayüzler tek kayıt üzerinden çalışır ve depolama ayrıntısı içermez; böylece sunucu uygulaması satır satır yazabilir.
  - Bugünkü uygulamalar `LocalMedicationRepository` ve `LocalDoseLogRepository`'dir; ikisi de `LocalDeviceStore`'u paylaşır. Göç iki listeyi birlikte yükseltir, doz onayı iki anahtarı tek `multiSet` ile yazar.
  - "Doz kaydı ve stok birlikte yazılır" kuralı `recordDose(log, medication)` sözleşmesindedir.
  - Bağlantı yalnızca `services/index.ts`'de kurulur.
- **Saf alan katmanı:** Modeller, doğrulama, yardımcılar, hatalar, tipler ve adaptör olmayan servisler React, React Native, Expo ve Supabase'i import edemez.
  - Kuralın adı `saf-alan-katmani`'dır (dependency-cruiser).
  - Adaptörler: `NotificationService`, `PhotoService`, `AuthService`, `ProfileRepository`, `supabase.ts`, `index.ts`.
  - `ReminderPlanner` kendi `ReminderTrigger` tipini üretir; bildirim kütüphanesinin biçimine çeviri `NotificationService`'tedir (Adapter).
- **Supabase tipleri:** `npm run tipler`, `supabase gen types` ile `src/types/database.ts`'yi üretir. İstemci `createClient<Database>` ile kurulur. Dosya elle değiştirilmez.
- **Sınır doğrulaması:** Cihazdan ve sunucudan okunan veri zod şemalarıyla doğrulanır.
  - Tek sözlük `validation/schemas.ts`'dir: saat, hafta günü, rol, aç/tok, e-posta ve an.
  - Formlar (`medication-input`, `auth-input`) aynı şemaları kullanır; böylece iki ayrı doğrulama sistemi yoktur.
  - Geçersiz alan güvenli varsayılana döner (`.catch`). Kullanılamayan kayıt atlanır ve `logger.warn` ile yazılır.
- **Hata yönetimi:** Kökte `ErrorBoundary` vardır. Hata ekranında "Bir sorun oldu" başlığı ve "Tekrar dene" düğmesi bulunur, hata `ILogger` ile kaydedilir. Kod `Logger` sınıfına değil `ILogger` arayüzüne bağlıdır.
- **Erişilebilirlik:**
  - `eslint-plugin-react-native-a11y` ve yerel `ilac/touchable-a11y` kuralı her dokunulabilir öğede `accessibilityLabel` ve `accessibilityRole` ister.
  - `touch-targets` testi dokunma alanının en az 48pt olduğunu ölçer.
  - Eklenti resmî olarak ESLint 8'e kadar destekliyor; `package.json`'daki `overrides` ile ESLint 9'la kullanılıyor ve kuralların çalıştığı denendi.
- **Commit standardı:** Conventional Commits (`tür(kapsam): Türkçe açıklama`) commitlint ile denetlenir.
  - Değişiklikler `CHANGELOG.md`'ye yazılır.
  - Dependabot her hafta npm güncellemesi için PR açar.

### Sonuçlar

- 2. parçada yalnızca `services/index.ts`'deki iki repository satırı değişir; servisler ve testleri aynı kalır.
- İş kuralları telefon olmadan, yalnızca Node'da test edilir; platforma bağlanan kod adaptörlerde toplanır.
- Bozuk veri uygulamayı çökertmez; sorun kayıtta görünür.
- **Görünüm değişikliği:** KVKK bağlantısı onay cümlesinin içinden alınıp altına, 48pt'lik kendi satırına kondu. Hata ekranının metni "Bir sorun oldu / Tekrar dene" oldu.
- **Bedeli:**
  - Cihaz deposu son okunan listeyi bellekte tutar; bütün yazmalar bu sınıftan geçtiği için disk ile bellek ayrışmaz.
  - a11y eklentisinin ESLint 9 desteği resmî değil; ESLint büyük sürüm yükseltmesinde yeniden denenmelidir.

## ADR-021: Sağlık verisi için açık rıza (KVKK)

**Tarih:** 26 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

- 2. turun 2. parçasında ilaç ve doz bilgisi ilk kez telefondan sunucuya (Supabase, AB – İrlanda, ADR-016) çıkıyor ve bağlı aile üyeleriyle paylaşılıyor.
- İlaç adı, dozu ve hangi dozun ne zaman alındığı kişinin sağlığı hakkında bilgi verir. KVKK 6. madde bunu **özel nitelikli kişisel veri** sayar. Bu veri, kanunda sayılan istisnalar dışında ancak ilgili kişinin **açık rızasıyla** işlenebilir.
- Kayıt ekranındaki onay (`ConsentCheckbox`) yalnızca aydınlatma metninin okunduğunu gösterir. Açık rıza ise belirli bir konuya ilişkin, bilgilendirmeye dayanan ve özgür iradeyle verilen ayrı bir beyandır; aydınlatma onayının içine gömülemez.
- Rıza verilmeden de uygulamanın asıl işi olan hatırlatma çalışmalı (ADR-003). Rızayı hizmetin ön koşulu yapmak, rızanın özgür iradeyle verilmesi şartıyla çelişirdi.

### Karar

- **Ayrı rıza ekranı:** Sade ve standart kullanıcıya bildirim izninden sonra bir kez "İlaç bilgileriniz hesabınızda saklansın mı?" ekranı gösterilir. Metin sade dildedir ve beş şeyi söyler:
  - hangi veri: ilaç adı, doz, saatler, kutudaki miktar, fotoğraf, doz geçmişi;
  - nerede: Avrupa Birliği'nde, İrlanda'daki Supabase sunucusunda;
  - kim görür: yalnızca kişi ve davet koduyla bağladığı yakınları;
  - neden: telefon değişse de veri kaybolmasın ve yakınlar ilaç ekleyip dozları takip edebilsin;
  - nasıl geri alınır: Ayarlar > "Sağlık verisi ve aile".
- **Seçim zorlanmaz:** "Kabul ediyorum" ve "Şimdilik hayır" aynı boydadır. Telefonda ilaç varsa ekran sayısını söyler; ilk yükleme ancak onayla başlar.
- **Rıza yoksa:**
  - Uygulama yalnızca telefonda çalışır; hatırlatma, onay ve geçmiş etkilenmez.
  - Eşitleme hiç çalışmaz.
  - "Ailemi bağla" ve kod üretme pasif görünür, altında "Yakınınızı bağlamak için sağlık verisi rızası gerekir" yazar.
- **Sunucu da denetler:** Rıza `health_consent_events` tablosunda olay olarak tutulur (yalnızca ekleme; metnin sürümüyle birlikte). RLS, sahibinin geçerli rızası olmayan kişi için ilaç, doz, fotoğraf ve telefon durumu yazılmasına izin vermez; davet kodu da üretilemez. Uygulamadaki bir hata rızasız veri gönderse bile sunucu reddeder.
- **Geri alma:** Ayarlar'dan onay sorularak yapılır. Sırası:
  1. eşitleme durur;
  2. fotoğraf dosyaları silinir;
  3. `withdraw_health_consent()` kişinin sunucudaki ilaç, doz, telefon durumu, davet kodu ve aile bağlantılarını siler, geri alma olayını yazar.

  Telefondaki ilaçlar ve hatırlatmalar kalır.

- **Aile rolü** rıza vermez; kendi sağlık verisi yoktur. Gördüğü veri, takip ettiği kişinin rızasına dayanır; rıza geri alınınca erişimi de biter.

### Sonuçlar

- Rıza kanıtı (kim, ne zaman, hangi metin sürümü) sunucuda silinmeden durur.
- Rızasız kullanıcı için davranış bugünküyle aynıdır; rıza vermemek hiçbir temel özelliği kapatmaz.
- **Bilinen sınırlılıklar:**
  - Rıza metni ve aydınlatma metni hukukçu tarafından gözden geçirilmedi; prototipte test verisi kullanılır (ADR-016, ADR-017).
  - Sunucu AB'de olduğu için gerçek kullanımda ADR-016'daki KVKK notu da geçerlidir: veriler Türkiye'de barındırılmalı ya da KVKK 9. madde uyarınca standart sözleşme yapılıp Kurum'a bildirilmelidir.
  - Geri alma internet ister. İnternet yoksa geri alma yapılmaz, hiçbir şey değişmez ve "İnternet bağlantısı gerekiyor" yazar; kullanıcı bağlantı gelince yeniden dener.
- Plan ve ekran metni: `docs/tur2-parca2-plan.md` (g bölümü).

## ADR-022: Bulut eşitleme ve outbox

**Tarih:** 27 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

- İlaçlar 2. parçaya kadar yalnızca telefondaydı. Aile üyesinin ilaç ekleyebilmesi ve telefon değişince verinin kaybolmaması için sunucuda da tutulmalı.
- Yaşlının telefonu internetsiz de tam çalışmalı: hatırlatma, onay ve geçmiş ağ beklememeli (ADR-001).
- Aynı ilacı iki kişi (yaşlı ve aile) aynı anda değiştirebilir.

### Karar

- **Telefon önce:** Yazma önce telefona yapılır, değişiklik `outbox` kuyruğuna girer (`OfflineFirstMedicationRepository`, `OfflineFirstDoseLogRepository`). Kuyruk aynı ilacın birden çok değişikliğini tek kayda indirir.
- **Eşitleme (`SyncService`):** önce kuyruk gönderilir, sonra imleçten (`server_updated_at`, metin olarak saklanır) sonraki değişiklikler alınır ve "telefona ulaştı" diye işaretlenir (`mark_delivered`). Açılışta, uygulama öne gelince, internet geri gelince, Realtime bildirimiyle ve 15 dakikada bir arka plan göreviyle çalışır. **6 Aralık eki:** Kuyruğa her giriş yazıldığında da 500 ms bekleyip tek eşitleme çalışır (`SyncService.requestRun`); art arda değişiklikler birleşir, süren eşitleme varsa o bitince bir kez daha çalışılır. Çıkışta kuyruk en fazla 5 saniye gönderilmeye çalışılır (`flush`); kalan varsa çıkış onayı "Gönderilmemiş N kayıt var; internete bağlanınca gönderilir" der, kayıt silinmez. `stop` da yanıt vermeyen sunucuyu en fazla 5 saniye bekler. Neden: simülatör denemesinde onaylanan doz kuyrukta kaldı, hesap değişince hiç gitmedi; aile uyarısı ve panel etiketi bu yüzden çıkmadı.
- **Çakışma:** Son yazan kazanır (`updated_at`). Sunucu tetikleyicisi eski sürümü hata vermeden atlar; `RemoteMedicationRepository` bunu fark eder ve güncel hâliyle `StaleWriteError` fırlatır. Telefon sunucudaki hâle geçer, ekranda "Bu ilaç bu arada değiştirilmiş; güncel hâli gösteriliyor." yazar.
- **Doz onayı** `record_dose` ile gider; aynı doz iki kez gönderilse de stok bir kez düşer.
- **Hatırlatmalar:** Eşitleme bir ilacı değiştirirse önce o ilacın bildirimleri kaldırılır, sonra liste yeniden kurulur. Ailenin düzenlemesi böyle telefona ulaşır.
- Eşitleme yalnızca sağlık verisi rızası varken çalışır (ADR-021). Rıza verilince telefondaki her şey bir kez yüklenir (`uploadAll`); dozlar stok yeniden düşmesin diye sıfır miktarla gider.

### Sonuçlar

- `MedicationService` ve ekranlar değişmedi; yalnızca `services/index.ts`'deki depo bağlantısı değişti (ADR-020'nin amacı).
- Ağ hatası işi durdurmaz; kuyruk bir sonraki denemede gider.
- **Bilinen sınırlılık:** iOS simülatöründe arka plan görevi çalışmaz; gerçek telefonda denenmelidir.

## ADR-023: Davet kodu ve aile bağlantısı

**Tarih:** 27 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

- Aile üyesi yaşlının hesabına e-posta ya da şifreyle erişmemeli. Bağlantıyı yaşlı başlatmalı ve istediğinde kaldırabilmeli.

### Karar

- Sade veya standart kullanıcı Ayarlar > "Ailemi bağla"dan 6 haneli, 24 saat geçerli, tek kullanımlık kod üretir ve telefonun paylaş menüsüyle gönderir. Kod üretmek rıza ister.
- Yalnızca aile rolü kod kullanabilir ("Kodla bağlan"); yakınlığını seçer ("Annem", "Babam", "Eşim" veya kendisi yazar).
- Kod tahminine karşı: sunucu 1 saatte 5 **başarısız** denemeden sonra doğru kodu da reddeder. Başarılı kullanım sayılmaz (`20261127100000_count_failed_attempts.sql`).
- Bağlantıyı iki taraf da kaldırabilir. RPC'ler hata fırlatmak yerine durum döner; deneme kayıtları böylece geri alınmaz.

### Sonuçlar

- Sunucudaki hata kodları `CareService`'teki tabloyla Türkçe mesaja çevrilir.
- RLS testleri art arda çalıştırılabilir; sınır testi kendi hesabını (F) kullanır.

## ADR-024: İlaç fotoğrafı deposu

**Tarih:** 27 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

- Fotoğraf yaşlının ilacı tanımasına yardım eder; aile eklediğinde yaşlının telefonunda da görünmeli. Telefon fotoğrafları birkaç MB'dır; kova 2 MB ile sınırlı.

### Karar

- Fotoğraf telefonda kaydedilirken uzun kenarı 1080 piksele küçültülür ve JPEG %70 ile sıkıştırılır (`PhotoService`, `utils/photo.ts`). Sunucuya bu küçük dosya gider.
- Özel `medication-photos` kovası; yol `{sahip}/{ilaç}-{zaman}.jpg`. İlk klasör kime ait olduğunu söyler; sahip ve bağlı aile görür, yükleme sahibin rızasını ister.
- Yükleme `RemoteMedicationRepository` içinde, ilaç satırından önce yapılır (`PhotoSync`). Böylece telefonun eşitlemesi ve aile tarafı aynı yoldan geçer. Fotoğraf değişince `photoPath` sıfırlanır, yenisi yüklenir, eskileri silinir.
- Gösterim: önce telefondaki dosya; yoksa imzalı adres (1 saat, `PhotoUrls` önbelleği). `expo-image` görüntüyü yoluyla (`cacheKey`) diskte saklar; imzalı adres yenilense de yeniden indirmez.

### Sonuçlar

- Bağlantı kaldırılınca aile fotoğrafa erişemez (RLS testinde denendi).
- **Bilinen sınırlılık:** Başka yerde değişen fotoğrafın eski yerel dosyası kullanılmaz ama telefondan silinmez.

## ADR-025: Aile paneli ve telefonun durumu (`reminders_until`)

**Tarih:** 27 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

- Aile, yakınının bugünkü dozlarını görmeli ve onun için ilaç ekleyebilmeli; ama yakının hatırlatmaları yalnızca yakının telefonunda kurulmalı.
- iOS'ta uzun kürlerin hatırlatmaları ancak uygulama açılınca tamamlanır (ADR-026); kimse açmazsa hatırlatmalar sessizce biter.

### Karar

- Panel her yakın için ayrı kart gösterir. Doz durumları ayrı bir kural yazılmadan `DoseCalculator.getTodayDoses` ile hesaplanır (`FamilyDashboardService`). Yüzde yoktur; "Bugün 1 / 3 ilaç alındı".
- Kaçırılan doz uyarısı (kırmızı kart) panel açıldığında hesaplanır. Uygulama kapalıyken sunucu taraflı tespit ve e-posta 3. parçadadır.
- Yakın için ilaç ekleme mevcut sihirbazı kullanır, başlıkta "<ad> için" yazar. `MedicationService` aynen kullanılır; yalnızca bağımlılıkları farklıdır: depo `RemoteMedicationRepository`, hatırlatıcı `NO_REMINDERS`. Aile telefonu yakının hatırlatmalarını kurmaz (testi var).
- Aile tarafında ekleme, düzenleme ve silme internet ister; düğmeler kapalıdır ve "İnternet bağlantısı gerekiyor" yazar.
- `delivered_at` boşsa ilaçta "Henüz telefona ulaşmadı" yazar.
- Yaşlının telefonu her hatırlatma kurulumundan sonra `device_status.reminders_until` yazar (`DeviceStatusReporter`). Değer yalnızca sınıra sığmayan planda dolu olur; tekrarlanan hatırlatmalarda boştur. 48 saatten az kaldıysa kartta "… telefonundaki hatırlatmalar yakında bitiyor" uyarısı çıkar.
- Yakına özel ekranların düzen dosyası (`yakin/[kisiId]/_layout.tsx`) veri sağlayıcısını kurar; katman kuralındaki düzen dosyası istisnası bunun için bütün `_layout.tsx` dosyalarına genişletildi.

### Sonuçlar

- Sihirbaz ve ilaç kartları yakın için değişmeden çalışır.
- Aile dozu onaylayamaz; dozu yalnızca yaşlı kendi telefonundan onaylar (RLS de izin vermez).

## ADR-026: Bildirim bütçesi (64 sınırı)

**Tarih:** 27 Kasım 2026 · **Durum:** Kabul edildi

### Bağlam

- iOS bir uygulama için en fazla 64 bekleyen bildirim tutar; fazlası sessizce atılır. Süreli ilaçlar gün gün kurulduğu için kolayca aşılır (6 gün × 3 saat × 4 ilaç = 72).

### Karar

- Tek bütçe: 60 bildirim (erteleme ve test için yer kalır). Önce tekrarlanan (sürekli) hatırlatmalar, kalan yere süreli hatırlatmalar en yakından başlayarak kurulur (`ReminderPlanner.planWithCoverage`).
- Sığmayan varsa kurulu son hatırlatma dozu söyler ve "Sonraki hatırlatmalar için Uygulamayı açın." diye biter. Kimliği `-son` ekiyle farklıdır; sonraki eşitlemede artık son değilse sıradan bildirimle değişir.
- Uygulama her açıldığında ve öne geldiğinde plan yeniden kurulur, pencere ileri kayar. Kurulu son anın değeri `reminders_until` olarak sunucuya gider (ADR-025).

### Sonuçlar

- Önce kırmızı test yazıldı (`ReminderPlanner.budget.test.ts`).
- Yaşlı haftalarca uygulamayı hiç açmazsa hatırlatmalar biter; aile bunu 48 saat önceden görür.

## ADR-027: Hesaba özel yerel veri

**Tarih:** 27 Kasım 2026 · **Durum:** Kabul edildi; ADR-012 ve ADR-020'deki "anahtarlar değişmez" kuralını günceller

### Bağlam

- Hesaplar 2. turda geldi ama ilaçlar, doz geçmişi ve hatırlatmalar telefonda tek bir yerde duruyordu. Aynı telefonda çıkış yapıp başka hesapla girilince önceki kullanıcının ilaçları görünüyor, hatırlatmaları çalıyordu. Bu hem hata hem gizlilik sorunudur (sağlık verisi, ADR-021).
- Rıza vermeyen kullanıcının verisi yalnızca telefondadır; çıkışta silinirse kaybolur.

### Karar

- **Anahtarlar kullanıcıya özel:** `UserScopedStore` (Decorator) her anahtarın önüne `u:<kullanıcı>:` ekler: `medications`, `doseLogs`, `schemaVersion`, `outbox`, `syncState`, `healthConsent`. Oturum yokken okuma boş döner, yazma reddedilir. Önekten sonraki adlar ve JSON alanları değişmez.
- **Hesap değişimi (`AccountSession`):** Oturum açılınca, kapanınca veya hesap değişince eşitleme durur, telefonda başka birinin hatırlatmaları varsa hepsi kaldırılır, depo yeni kullanıcıya geçer ve bellekteki kopya bırakılır. Yerel veri silinmez.
- **Yeni kullanıcının hatırlatmaları** listesi yüklenince kurulur. Kök düzen, hesap etkinleşmeden ilaç listesini yüklemez ve hesap değişince sağlayıcıyı yeniden kurar (`useActiveAccount`).
- Aynı kişi uygulamayı yeniden açınca hiçbir şey kaldırılmaz; en son kimin girdiği kullanıcıya özel olmayan `activeUser` anahtarında tutulur.
- **schemaVersion 4:** Oturum öncesinden kalan veri ilk giren kullanıcıya bir kez taşınır (önce kopyalanır, sonra eski anahtarlar silinir). Kullanıcının kendi verisi varsa eski veri üzerine yazılmaz.

### Sonuçlar

- Önce iki kullanıcının çıkış/giriş senaryosunu gösteren başarısız test yazıldı (`accounts.integration.test.ts`), sonra düzeltildi.
- Arka plan eşitleme görevi de önce oturumdaki hesaba geçer.
- Profil önbelleği (`profile`) ve fotoğraf dosyaları kullanıcıya özel değildir; profil önbelleği yalnızca oturumdaki kullanıcınınkini kabul eder, fotoğraf adları ilaç kimliğiyle benzersizdir.

## ADR-028: Güvenilirlik ilkesi: tıbbi yorum yok

**Tarih:** 28 Kasım 2026 · **Durum:** Kabul edildi; ADR-008'i genişletir

### Bağlam

- Sonraki parçalarda yapay zekâ (kullanma talimatından bilgi) ve Tahlillerim geliyor. Yaşlı kullanıcı uygulamanın söylediğini doktor tavsiyesi gibi algılayabilir; yanlış ya da uydurma bir bilgi sağlığa zarar verebilir.
- Dil modelleri kaynakta olmayan bilgiyi akıcı biçimde üretebilir.

### Karar

- **Uygulama tıbbi yorum yapmaz.** Yalnızca kullanıcının ve doktorun verdiği bilgiyi düzenler, hatırlatır ve gösterir.
- **Tahlil değerleri hiçbir zaman okunmaz ve yorumlanmaz.** Tahlillerim yalnızca dosya saklar ve gösterir (yapay zekâ yok); "normal", "yüksek" gibi değerlendirme yapılmaz.
- **Yapay zekâ yalnızca kaynaktan alıntı yapar.** Kullanma talimatındaki cümle olduğu gibi aktarılır. Bulunamazsa "bulunamadı" denir, tahmin edilmez. Kullanıcı onaylamadan hiçbir alıntı kaydedilmez.
- Doz zamanlaması (zamanında, erken, geç) yorum değil, kullanıcının girdiği saatle onay anının karşılaştırılmasıdır.

### Sonuçlar

- Yapay zekâ çıktısı, talimat metninde birebir geçip geçmediği denetlenerek doğrulanabilir.
- Bazı kullanıcılar yorum bekleyebilir; uygulama bunun için doktora yönlendirir.

## ADR-029: WhatsApp bildirimi kapsam dışı

**Tarih:** 28 Kasım 2026 · **Durum:** Kabul edildi (gelecek çalışma)

### Bağlam

- Aileler WhatsApp'ı e-postadan daha sık kullanıyor; kaçırılan doz bildiriminin WhatsApp'tan gelmesi istenebilir.
- Uygulama adına otomatik mesaj göndermek için Meta WhatsApp Business Platformu gerekir. Bu platform ücretlidir ve gönderilecek her mesaj şablonunun Meta tarafından onaylanmasını ister.

### Karar

- WhatsApp bildirimi bu projenin kapsamı dışındadır.
- Bildirimler 3. parçada kanal yapısıyla (Strategy) kurulacak: e-posta ve panel uyarısı. Kanallar ortak bir arayüzü uygular.

### Sonuçlar

- WhatsApp ileride tek bir kanal sınıfı eklenerek, diğer kodlar değişmeden desteklenebilir (gelecek çalışma).
- Bitirme projesinde ücretli bir hizmete ve dış onay sürecine bağımlılık olmaz.

## ADR-030: Doz zamanlaması, çok erken sorusu ve "Geri al"

**Tarih:** 2 Aralık 2026 · **Durum:** Kabul edildi

### Bağlam

- Aile ve doktor, dozun yalnızca alınıp alınmadığını değil, ne zaman alındığını da görmek istiyor. Yaşlı kullanıcı "Aldım"a yanlışlıkla ya da çok erken basabiliyor; yanlış kayıt stoğu düşürüyor ve ailede yanlış bilgi oluşturuyordu. Kaydı düzeltmenin yolu yoktu.

### Karar

- **Zamanlama saklanmaz, hesaplanır** (ADR-012 gibi): `doseTimingOf(doz saati, onay anı)`. Doz saatinden 30 dakika önce ve sonrası zamanında; 30 dakika–2 saat önce erken; 2 saatten önce çok erken; 30 dakikadan sonra geç. Sınırlar dahil zamanında/erken tarafındadır (tam 30 dk zamanında, tam 2 saat önce erken). 30 dakika, kaçırılma süresiyle aynı sabittir (`ON_TIME_WINDOW_MS`). "2 saatten fazla geç" ayrı sınıf değildir (`isLateOverTwoHours`, e-posta için).
- Gösterim: "Erken alındı · 1 saat 10 dakika önce", "Geç alındı · 45 dakika sonra". Bugün, Geçmiş ve Aile Paneli'nde; zamanında alınan dozda ek yazı yok. Bu bir yorum değil, iki saatin farkıdır (ADR-028).
- **Çok erken soru:** İlaç zamanı ve Sade ekranında tam ekran "Bu dozun saati 20:00. Şimdi almak istediğinize emin misiniz?", iki aynı boy büyük düğme: "Evet, aldım" / "Hayır, yanlışlıkla bastım". "Hayır" hiçbir şey yazmaz.
- **Geri al:** Onaydan sonra 10 saniye soru sormadan; sonra dozun kendi günü bitene kadar onay penceresiyle (İlaç zamanı ekranı; Sade'de sıradaki dozun saati gelene kadar). Kayıt silinir, stok formun kuralıyla geri eklenir (`MedicationForm.stockAfterUndo`, sayılamayan formda değişmez, en fazla 999). Doz yeniden Bekliyor olur; süresi geçmişse Kaçırıldı.
- **Depo:** `DoseLogRepository.removeDose(log, medication)` kayıt ve stoğu birlikte yazar (`recordDose`'un tersi). Kuyrukta `doseUndone` girer; **gönderilmemiş onay geri alınırsa ikisi birbirini siler** (sunucuya hiç gitmemiş dozun geri alınması hiç düşmemiş stoğu artırırdı). Geri almadan sonra yeniden onay gelirse ikisi sırayla kalır.
- **Sunucu:** `undo_dose(p_id, p_amount)` (security invoker): sahibin kendi satırını siler ("Sahip doz kaydını siler" kuralı), satır "alındı" ise stoğu `least(stock + amount, 999)` yapar. İkinci istek stoğu değiştirmez. Stok `record_dose` ile aynı yoldan güncellenir: tetikleyici eski sürüm sanıp atlamaz, `delivered_at` boşalmaz (RLS testinde).

### Sonuçlar

- Yanlış onay yaşlı tarafından düzeltilebilir; aile yanlış bilgiyi kısa süre görebilir.
- Önceki günün kaydı geri alınamaz; Geçmiş değişmez.
- **"Tekrar almayın" (A4):** Bugünkü dozu saatinden önce kaydedilen (erken alınan) saat için o günün tekrarlanan hatırlatması kaldırılır; doz saatinde tek seferlik bilgi bildirimi çalar: "Aspirin dozunu 06:30'da aldınız. Tekrar almayın." (kimlik `<ilaç>-<saat>-<tarih>-bilgi`; dokununca onay sayfası açılmaz, `data` boş). Tekrarlanan bildirimin tek günü iptal edilemediği için o saatin sonraki 7 günü tek tek kurulur; saat geçince plan tekrarlanana döner. Önceden atlanan dozun saatinde hiçbir şey çalmaz. Saatin eki (`'da/'de/'te/'ta`) okunuşa göre seçilir (`clockWithLocative`).

## ADR-031: İkinci hatırlatma ve bütçedeki yeri

**Tarih:** 2 Aralık 2026 · **Durum:** Kabul edildi

### Bağlam

- Yaşlı kullanıcı ilk bildirimi kaçırabiliyor (telefon başka odada, ses kısık). Doz 30 dakika sonra "kaçırıldı" sayılıyor ve aile bunu görüyor; arada bir hatırlatma daha bu sayıyı azaltır.
- iOS en fazla 64 bekleyen bildirim tutar; ADR-026 toplamı 60'ta tutuyor. Tekrarlanan bildirimin tek günü iptal edilemez.

### Karar

- Doz saatinden 30 dakika sonra (kaçırılma anıyla aynı) tek seferlik ikinci hatırlatma: başlık "Hatırlatma: Aspirin", metin "08:00 dozunuz henüz alınmadı. Onaylamak için dokunun." Kimlik `<ilaç>-<saat>-<tarih>-t2`; dokununca o günün onay sayfası açılır.
- Yalnızca **önümüzdeki 24 saatteki bekleyen dozlar** için kurulur. Plan doz kayıtlarını bilir (`ReminderContext`: telefondaki kayıtlar ve ayar); alınan ve atlanan doza ikinci hatırlatma kurulmaz. Her onay, atlama ve geri almadan sonra `DoseService` planı yeniden kurar; pencere her açılışta ve her kararda ileri kayar.
- Ayarlar > Bildirimler > "İkinci hatırlatma": Açık / Kapalı kartları (varsayılan açık). Ayar telefonda kullanıcıya özel `u:<id>:reminderSettings` anahtarında (ADR-027); bozuksa varsayılan. Değişince plan yeniden kurulur. Aile telefonunda plan kayıtları bilmediği için ikinci hatırlatma kurulmaz.
- **Bütçe sırası:** 1) tekrarlanan hatırlatmalar ve "tekrar almayın" bilgileri, 2) 24 saat içindeki süreli ilk hatırlatmalar, 3) ikinci hatırlatmalar, 4) kalan süreli ilk hatırlatmalar en yakından. Sığmayan ilk hatırlatma varsa kurulu son ilk hatırlatma "Uygulamayı açın" der; `remindersUntil` yalnızca ilk hatırlatmalara göre hesaplanır.

### Sonuçlar

- Uygulama 24 saatten uzun hiç açılmaz ve hiç onay yapılmazsa ikinci hatırlatmalar durur; ilk hatırlatmalar sürer.
- Doz kayıtları okunamazsa plan onlarsız kurulur: ilk hatırlatmalar yine çalar, ikinci hatırlatma kurulmaz (yanlışlıkla alınmış doza çalmasın).

## ADR-032: Doz atlama

**Tarih:** 2 Aralık 2026 · **Durum:** Kabul edildi

### Bağlam

- Doktor bir dozu kesmesini söyleyebilir ya da kullanıcı bilerek almayabilir. Bu doz "kaçırıldı" görünürse hem yanlış bilgi olur hem de aile gereksiz yere uyarılır.

### Karar

- `DoseLog`'a isteğe bağlı `status: 'skipped'` eklendi; yoksa doz alınmıştır. Mevcut alan adları ve `schemaVersion` değişmedi. Bilinmeyen durum değeri "alındı" sayılır. `takenAt` atlamada karar anıdır; sunucuya `taken_at = null` gider.
- `DoseStatus`'a `atlandi` eklendi. Atlanan doz kaçırılmış sayılmaz, alınmış da sayılmaz: "Bugün 1 / 3" toplamında kalır, alınana eklenmez. Sade ekranın odağı sıradaki doza geçer. Stok değişmez.
- "Bu dozu atla" İlaç zamanı ve Sade ekranında, onay penceresiyle; gerekçe sorulmaz (ADR-028). Atlama da "Geri al" ile kaldırılır ("Atlamayı geri al").
- **Uyum:** alınan / (alınan + kaçırılan + atlanan). Geçmiş'te gri "Atlandı" ve uyum kartında "Atlanan doz: N".
- **Sunucu:** `skip_dose` (security invoker; `record_dose` ile aynı sahiplik ve rıza kuralları). Aile tarafı atlanan dozu okur ve "Atlandı" gösterir.

### Sonuçlar

- Atlanan doz için kaçırılan doz uyarısı çıkmaz (sunucu görevi de aynı kuralı kullanacak).

## ADR-033: Sunucu görevi, kural paylaşımı ve saat dilimi

**Tarih:** 5 Aralık 2026 · **Durum:** Kabul edildi

### Bağlam

- Aile, kaçırılan dozu yalnızca Aile Paneli'ni açınca görüyordu. Uygulama kapalıyken haber verebilmek için tespit sunucuda yapılmalı.
- Doz kuralları (`DoseCalculator`, 30 dakika, zamanlama) uygulamada ve testli. Sunucuda ikinci bir kural seti (SQL veya ayrı kod) yazılırsa ikisi zamanla ayrışır.
- Hastanın "08:00"ı saat dilimine bağlı bir andır; sunucu UTC'de çalışır.

### Karar

- **Akış:** `pg_cron` her 5 dakikada `private.call_family_alert_job()` ile Edge Function `aile-bildirimi`'ni çağırır (`pg_net`). Fonksiyon `family_alert_patients()` ile rızası geçerli, saat dilimi dolu ve bağlı aile üyesi olan hastaları alır; ilaçlarını (silinmemiş) ve son günlerin doz kayıtlarını okur; `DoseAlertDetector` ile olayları bulur; `family_alerts`'e `on conflict do nothing` ile yazar. Aynı doz ve olay için tek satır (`unique (patient_id, dose_id, kind)`).
- **Olaylar:** kaçırıldı (saat + 30 dk, kayıt yok; atlanan hariç), çok erken alındı (2 saatten önce), 2 saatten fazla geç alındı.
- **Taşma koruması:** yalnızca `max(ilk bağlantı anı, şimdi − 6 saat)` sonrasındaki dozlar; görev ilk açıldığında veya kesintiden sonra eski dozlar için uyarı yağmaz.
- **Kural paylaşımı:** tek kaynak `app/src`. Giriş dosyası `src/domain/server-rules.ts`; `npm run paylas` import ağacını `supabase/functions/_shared/kurallar/`'a kopyalar (yollar Deno'ya çevrilir, `zod` → `npm:zod@<sürüm>`, her dosyada "elle değiştirmeyin" başlığı). İzin verilen klasörler `domain`, `models`, `services`, `utils`, `validation`, `types`, `errors`; başka klasör veya paket görülürse betik durur. `npm run kontrol` ve CI `paylas -- --kontrol` ile kopyanın güncelliğini, `npm run sunucu` ile Deno tip kontrolünü ve fonksiyon testlerini çalıştırır.
- **Saat dilimi:** `WallClock` anları hastanın duvar saatine çevirir; hesap telefondakiyle birebir aynıdır. Saat dilimi boş olan hasta atlanır (ADR-038).
- **Güvenlik:** fonksiyon `verify_jwt = false`, çağrıyı `x-cron-secret` başlığıyla sabit süreli karşılaştırmayla doğrular. Sır fonksiyonun secrets'ında (`CRON_SECRET`) ve Vault'ta (`aile_bildirimi_secret`, `aile_bildirimi_url`) durur; kodda ve migration'da yok. Veritabanına service_role ile bağlanır; bu anahtar yalnızca Edge Function ortamındadır. `family_alerts`'i yalnızca bağlı aile okur; uygulama yazamaz. `family_alert_patients()` yalnızca `service_role`'e açıktır (`has_health_consent` `private` şemasında olduğu için gerekti).
- **Dil:** e-posta metni "kaçırdı" değil "uygulamada işaretlenmedi" der ve telefonun son bağlantı anını ekler (E bölümü; ADR-028).

### Sonuçlar

- Telefon internetsizken alınan doz sunucuya ulaşmamışsa yanlış "işaretlenmedi" uyarısı olabilir; metin bunu açıkça söyler.
- Görev 5 dakikada bir çalıştığından uyarı en geç ~5 dakika gecikir.
- Kanallara dağıtım (panel, e-posta) ve tercihler ADR-034'tedir.
- Sırrı yenilemek: yeni değer hem `supabase secrets set CRON_SECRET=…` hem `vault.update_secret` ile yazılır.

## ADR-034: Bildirim kanalları ve e-posta servisi

**Tarih:** 5 Aralık 2026 · **Durum:** Kabul edildi

### Bağlam

- Sunucu görevi olayları buluyor (ADR-033); aile üyesine ulaştırılmaları gerekiyor. Bugün panel ve e-posta, ileride WhatsApp (ADR-029) olabilir.
- Ücretsiz e-posta planlarında günlük sınır var; alan adı olmadan gönderim kısıtlı.

### Karar

- **Strategy:** `AlertChannel` arayüzü (`isEnabledFor`, `send`), `PanelChannel` (her zaman; teslimat satırı paneldeki uyarıdır), `EmailChannel` (`EmailSender` portu ile). `AlertDispatcher` kanalları sırayla dener; birinin hatası diğerini durdurmaz, hata `alert_deliveries.error`'a yazılır. Yeni kanal tek sınıftır.
- **Olaylar:** yalnızca kaçırılan, çok erken ve 2 saatten fazla geç alınan doz. Metin ortak (`utils/family-alert-text.ts`): "Ayşe Yılmaz'ın 08:00 Metformin dozu 08:30'a kadar uygulamada işaretlenmedi. Telefon en son 07:12'de bağlandı." E-postada saatler hastanın saat dilimiyle, panelde telefonun saatiyle. Tavsiye yok (ADR-028). Ad hitapsız yazılır: uygulama kişinin cinsiyetini bilmez, addan çıkarılmaz.
- **E-posta tercihi:** `notification_preferences.email_alerts`, satır yoksa açık (onaylanan karar 1). Aile üyesi başına günde en fazla 20 başarılı e-posta; sonrası yalnızca panel.
- **Alıcılar:** `family_alert_recipients()` (yalnızca service_role) e-posta adresini `auth.users`'tan okur; bağlantıdan önceki doz o kişiye gitmez.
- **Panel:** "Son uyarılar" son 24 saatin görülmemiş panel teslimatlarıdır; Realtime ile güncellenir, "Gördüm" `seen_at`'i doldurur. Panelin kendi hesapladığı kaçırılan doz kartı, sunucu aynı doz için uyarı ürettiyse gösterilmez.
- **Dağıtım kaldığı yerden sürer:** Her çalışmada son 6 saatte yazılmış uyarılar da ele alınır. Bir aile üyesi × kanal için teslimatı olmayan (görev uyarıyı yazıp dağıtmadan çöktüyse) kanallar gönderilir; başarısız e-posta sonraki çalışmada yeniden denenir (`attempts`, en fazla 3). Panel bir kez yazılır; `unique (alert_id, caregiver_id, channel)` tekrarı engeller.
- **E-posta servisi:** Resend (HTTP API, tek `fetch`). Anahtar yalnızca Supabase secrets'ta (`RESEND_API_KEY`); yoksa e-posta kanalı kurulmaz, panel çalışır. Gönderen `ALERT_FROM` (varsayılan `onboarding@resend.dev`). Hata metnindeki e-posta adresleri kayda `<adres>` olarak yazılır.

### Sonuçlar

- Alan adı olmadan Resend yalnızca hesabı açan adrese gönderir; başka adrese giden e-posta hata olarak kaydedilir, panel yine çalışır.
- Servis değiştirmek tek adaptördür (`supabase/functions/aile-bildirimi/resend.ts`).
- Teslim "en az bir kez"dir: görev e-postayı gönderip teslimatı yazamadan çökerse sonraki çalışmada aynı e-posta yeniden gidebilir. Gönderimden önce yazmak e-postanın hiç gitmemesi riskini getirirdi; yaşlı takibinde fazladan bir e-posta, gitmeyen bir e-postadan iyidir.
- Bir aile üyesi e-postayı kapalıyken gelen uyarıdan sonraki 6 saat içinde tercihi açarsa o uyarının e-postası da gider.

## ADR-035: Doktor için PDF uyum raporu

**Tarih:** 5 Aralık 2026 · **Durum:** Kabul edildi

### Bağlam

- Doktor kontrolünde "ilaçlarınızı düzenli kullanıyor musunuz?" sorusuna hafızadan değil kayıttan cevap verilebilmeli.
- Rapor hem kişinin kendisi hem aile üyesi tarafından oluşturulabilmeli; silinmiş ilaçların silinmeden önceki dozları da sayılmalı (ADR-036).
- Uygulama tıbbi yorum yapmaz (ADR-028).

### Karar

- **Hesap:** `AdherenceReportService` (saf) dönemin günlerini `DoseCalculator.getDosesOn` ile dolaşır; yeni kural yazmaz. Uyum = alınan / (alınan + kaçırılan + atlanan); yanında alınan, kaçırılan ve atlanan sayıları ayrı ayrı, erken ve geç sayıları da yazılır (onaylanan karar 2). Bekleyen doz sayılmaz.
- **İçerik:** ad, dönem, oluşturulma anı; ilaç listesi (doz, saatler, aç/tok; silinmiş ilaçta "(silindi: 12 Kasım)"); ilaç bazında ve toplam uyum; kaçırılan, atlanan, erken ve geç doz listeleri. Alt not: "Bu rapor hastanın uygulamada işaretlediği kayıtlara dayanır." Renkli değerlendirme veya "iyi/kötü" yok.
- **HTML:** `utils/report-html.ts` (saf); bütün metinler kaçışlanır. Kâğıt için en küçük yazı 12pt; ekrandaki 18pt kuralı PDF'e uygulanmaz.
- **PDF:** `PdfExporter` (adaptör) `expo-print` ile A4 PDF üretir, `expo-sharing` ile paylaşma penceresini açar. Tek uygulaması olduğu için arayüz eklenmedi; kanca testlerinde `@/services` sahtelenir.
- **Dönem:** Son 7 gün, Son 30 gün (varsayılan), Son 3 ay, Özel. Özel dönemde başlangıç ve bitiş tarihi ortak tarih alanına rakamla yazılır (8 Aralık 2026, ADR-044; önce "± 1 gün / ± 1 ay" düğmeleri vardı); bitiş bugünü geçemez, aralık en fazla 1 yıl (`utils/report-period.ts`).
- **Veri:** kişinin kendisi için telefondaki kayıtlar. Aile için yakının sunucudaki ilaçları, silinmiş ilaçları (`deleted_at` dolu satırlar; RLS zaten izin veriyor) ve dönemin başından bu yana doz kayıtları (`createFamilyServices.reportData`).
- **Ekranlar:** Ayarlar > "Doktor için rapor" (sade ve standart) ve yakının ilaç sayfasında "Rapor oluştur"; ikisi aynı `AdherenceReportView`'u çizer.

### Sonuçlar

- Rapor, işaretlenmiş kayıtları sayar; ilacın gerçekten içildiğini bilmez. Bu sınır alt notta yazılıdır.
- `@expo/ui` tarih seçicisi denenmedi. İlk sürümdeki adımlayıcıda uzak tarihe gitmek birkaç dokunuş istiyordu; ADR-044 ile rakamla yazılan alana geçildi.
- `expo-print` ve `expo-sharing` yerel modüldür; yeni geliştirme derlemesi gerekir.

## ADR-036: Silinen ilaçların arşivi

**Tarih:** 2 Aralık 2026 · **Durum:** Kabul edildi; ADR-012'deki "Silinen ilaç" satırını değiştirir

### Bağlam

- Silinen ilacın doz onayları telefonda duruyordu ama Geçmiş'te görünmüyordu: ilaç listeden tamamen çıkıyordu, doz kaydında ilaç adı ve planı yok. Doz durumları hesaplandığı için (ADR-012) ilaç olmadan doz da üretilemiyordu.
- Doktor için PDF raporu (3. parça) da silinmiş ilaçların geçmiş dozlarını içermeli.

### Karar

- **Arşiv:** Silinen ilaç `medications`'tan çıkarılıp silinme anıyla (`deletedAt`) kullanıcıya özel yeni `medicationArchive` anahtarına yazılır. İki anahtar tek `multiSet` ile yazılır (`LocalDeviceStore.archiveMedication`). Mevcut anahtar ve alan adları değişmez.
- Silme hangi yoldan gelirse gelsin (kullanıcı sildi ya da eşitleme ailenin silmesini getirdi) aynı yerden geçer: `LocalMedicationRepository.remove`.
- **Hesap değişmez:** Arşivdeki ilacın son planı, silinme anında biten eski plan (`pastPlans`) olur, geçerli planın saati kalmaz (`historicalMedications`). `DoseCalculator` hiç değişmeden silinme anına kadarki alınan, kaçırılan dozları üretir, sonrasını üretmez.
- **Eski veri:** Arşivden önce silinmiş ilaçların sahipsiz kayıtları "Silinmiş ilaç" adıyla yalnızca "Alındı" olarak gösterilir; planı bilinmediği için kaçırılan doz hesaplanamaz.
- Arşivi yalnızca Geçmiş (ve rapor) kullanır; Bugün ekranı, hatırlatmalar ve ilaç listesi kullanmaz. Ekranda adın yanında "(silindi)" yazar, fotoğraf (silindiği için) gösterilmez.
- `MedicationRepository` arayüzüne `loadArchived()` eklendi: silme zaten bu deponun işi; ayrı bir arayüz, aynı veriyi iki yerden yönetmek olurdu. Aile tarafı (`RemoteMedicationRepository`) şimdilik boş liste döner; sunucuda silinen ilaç `deleted_at` ile durduğu için rapor parçasında oradan okunacak.

### Sonuçlar

- Önce hatayı gösteren başarısız test yazıldı (`deleted-medication-history.integration.test.ts`), sonra düzeltildi.
- Bozuk arşiv verisi diğer anahtarlar gibi yedeklenir, okunamayan kayıt atlanır; uygulama açılır.
- Arşiv silinmez, zamanla büyür (ilaç başına bir kayıt).

## ADR-037: Hesap silme

**Tarih:** 5 Aralık 2026 · **Durum:** Kabul edildi

### Bağlam

- KVKK'da veri sahibi verisinin silinmesini isteyebilir; uygulama mağazaları da hesabın uygulama içinden silinebilmesini ister.
- Kullanıcıyı silmek service_role anahtarı ister; bu anahtar uygulamaya giremez.
- Yaşlı kullanıcı için yanlışlıkla silme ciddi bir kayıptır.

### Karar

- **Sunucu:** Edge Function `hesabi-sil`. Ağ geçidinin JWT denetimi kapalı; fonksiyon anahtarı Auth sunucusuna doğrulatır (`auth.getUser`) ve `iat` 5 dakikadan eskiyse `stale_session` ile reddeder. Önce `medication-photos/<kimlik>/` altındaki bütün dosyalar sayfa sayfa silinir (Storage, kullanıcı silinince dosyaları silmez); biri başarısız olursa kullanıcı silinmez (yarım silme yok). Sonra `auth.admin.deleteUser`. Profil silinince ilaçlar, doz kayıtları, telefon durumu, bağlantılar (iki yönde), davet kodları, rıza olayları, uyarılar, teslimatlar ve tercihler `on delete cascade` ile gider. Çekirdek saf fonksiyondur (`delete-account.ts`), Deno ile test edilir.
- **Aile üyesinin eklediği ilaç:** yakının ilacı olarak kalır; `created_by` boşalır. Bu güncelleme `medications_before_write` tetikleyicisinde düzenleme sayılmaz (sürüm ve "telefona ulaştı" değişmez).
- **Uygulama (`AccountDeletionService`):** internet yoksa ve şifre boşsa hiçbir şey yapılmaz. Şifre `signInWithPassword` ile doğrulanır (aynı zamanda taze oturum); yanlışsa "Şifre yanlış.". Sunucu silemezse telefondaki veri ve oturum yerinde kalır. Silindikten sonra telefonda eşitleme durur, hatırlatmalar, ilaç fotoğrafları ve kullanıcıya özel bütün anahtarlar (`u:<kimlik>:`) silinir, oturum kapanır; bu adımlardaki bir hata kaydedilir ama çıkışı durdurmaz. Hoş geldiniz ekranı "Hesabınız silindi" der.
- **Arayüz:** Ayarlar > "Hesabımı sil" tam ekran onay: silinecekler sade dille, "Bu işlem geri alınamaz.", şifre alanı, kırmızı "Hesabımı kalıcı olarak sil" ve aynı boyda "Vazgeç".
- **Rıza kayıtları** da silinir (onaylanan karar 6).

### Sonuçlar

- Gerçek kullanımda rıza kanıtının yasal saklama süresi boyunca tutulması gerekebilir; bu prototipte silme talebi öncelikli tutuldu.
- Silme geri alınamaz; yedek veya bekleme süresi yoktur.
- Fotoğraflar silinip kullanıcı silinemezse fotoğraflar gider, hesap kalır; kullanıcı yeniden denediğinde silme tamamlanır.

## ADR-038: Profil düzenleme ve telefonun saat dilimi

**Tarih:** 5 Aralık 2026 · **Durum:** Kabul edildi

### Bağlam

- Ad yalnızca kayıtta yazılıyordu; yanlış yazılan ad düzeltilemiyordu.
- Kaçırılan doz uyarısını sunucu görevi hesaplayacak (tur3-plan D). "08:00 dozu" hastanın saatine göre bir andır; sunucu hastanın saat dilimini bilmeli. Türkiye dışında (ör. Kıbrıs, kışın UTC+2) yaşayan kullanıcı da var.

### Karar

- **Ad:** Ayarlar > hesap kartındaki kalem → Profil ekranı. Kayıttaki ad kuralı tek fonksiyonda (`nameError`), ad `formatPersonName` ile biçimlenip `ProfileRepository.updateName` ile yazılır, cihaz kopyası güncellenir. Sade modda da aynı ekran.
- **Saat dilimi:** `profiles.time_zone` (boş olabilir, **sabit varsayılan yok**). Telefon `Intl` ile okuduğu IANA adını `AuthService.loadProfile`'da (giriş, kayıt ve her açılış) profildekiyle karşılaştırır, farklıysa yazar. Yazılamazsa giriş bozulmaz, sonraki açılışta yeniden denenir. Saat dilimi `AuthService`'e fonksiyon olarak verilir (testte sabit değer).
- Sunucuda tanınmayan ad tetikleyiciyle reddedilir; sütun düzeyindeki güncelleme izni yalnızca `time_zone` için genişletildi, kural aynı (yalnızca kendi satırı).
- Saat dilimi boş olan hasta sunucu görevinde atlanır: yanlış saate göre uyarı vermektense hiç vermemek. Sunucu tarafının kullanımı ADR-033'tedir.
- Plandaki ADR-030…037 numaraları korunmak için bu karar 038 numarasını aldı.

### Sonuçlar

- Bağlı aile, profili okuyabildiği için hastanın saat dilimini de görür; düşük hassasiyetli bilgi sayıldı.
- Yolculukta telefon açıldığında saat dilimi kendiliğinden güncellenir.

## ADR-039: Sesli bildirim

**Tarih:** 5 Aralık 2026 · **Durum:** Kabul edildi

### Bağlam

- Yaşlı kullanıcı telefonun standart bildirim sesini her zaman ilaçla ilişkilendirmiyor; "İlaç vakti" diyen bir ses daha anlaşılır.
- iOS ve Android bildirim sesini uygulamaya gömülü sabit bir dosyadan çalar; ilaca özel kayıt kurulamaz. iOS'ta ses 30 saniyeden kısa olmalı.
- Erken alınan dozun saatindeki "Tekrar almayın" bildirimi de bir hatırlatmadır. O anda "İlaç vakti" demek kullanıcıyı ikinci kez ilaç almaya yöneltebilir.

### Karar

- **Ayar:** Ayarlar > Bildirimler > "Bildirim sesi": Türkçe / English / Standart ses, varsayılan Türkçe (`ReminderSettings.sound`). Sade ve Standart aynı ayarı kullanır. Ayar alanı olmayan eski kayıt Türkçe sayılır.
- **Hangi bildirim:** İlk ve ikinci hatırlatma, erteleme ve test bildirimi seçilen sesi çalar. "Tekrar almayın" (`ReminderContent.kind = 'info'`) **her zaman standart ses** çalar.
- **Dosyalar:** `assets/sounds/ilac_vakti_tr.wav` ve `medicine_time_en.wav`; expo-notifications eklentisiyle gömülür. Biçim iOS ve Android'in ikisinde de çalan WAV: mono, 44,1 kHz, 16 bit PCM, 30 saniyeden kısa. Android kaynak adında tire olamadığı için ad alt çizgilidir. Biçim ve süre testle denetlenir. Dosyalar macOS `say` ile üretildi ve kalıcı olarak böyle kalır (6 Aralık); kendi kayıt isteğe bağlı olarak aynı adla konabilir.
- **Ses lisansı:** Sesler macOS sistem sesleriyle (Yelda, Samantha) üretildi; kişisel ve ticari olmayan kullanım içindir. Ticari yayında lisanslı ses ya da özgün kayıt kullanılmalıdır.
- **Android:** Android 8+ sesi kanaldan alır ve kanalın sesi sonradan değişmez; bu yüzden her ses için ayrı kanal vardır (`ilac-hatirlatma`, `-tr`, `-en`). Standart kanal eski kimliğini korur.
- **Ses değişince:** Bildirim kimlikleri sesten bağımsız olduğu için eşitleme farkı görmez. `ReminderSettingsService` sesin değiştiğini görünce `sync(..., { rescheduleAll: true })` çağırır; kurulu hatırlatmalar silinip yeni sesle kurulur. Erteleme ve test bildirimlerine dokunulmaz.
- **Uygulama açıkken:** Doz bildirimi gelince `DoseAnnouncer` ilacın adını, dozunu, aç/tok bilgisini ve saatini seçilen dilde okur (expo-speech, `SpeechService`): "İlaç vakti. Parol, 1 tablet. Tok karnına alın. Saat 08:00." Okuma ile bildirim sesi üst üste binmesin diye o anda bildirim sesi çalmaz; okuma "İlaç vakti" ile başlar. Standart ses seçiliyse okuma yoktur. Yalnızca kullanıcının girdiği bilgiler okunur (ADR-028).
- **Sessiz mod:** iOS sessiz moddayken bildirim sesi de sesli okuma da çalmaz; bu, telefonun kuralıdır ve uygulama aşmaz.
- **"Dinle" düğmesi (6 Aralık eki):** Sade ana ekrandaki ilaç kartında, İlaç zamanı ekranında ve Bugün'deki her doz satırında 56pt "Dinle" düğmesi var. Düğme ilacın adını, dozunu, aç/tok bilgisini ve saatini okur: "Parol, 1 tablet. Tok karnına alın. Saat 08:00." Metnin tek kaynağı `doseSpeech`'tir; bildirim okuması bunun başına "İlaç vakti." ekler (`doseAnnouncement`). "Dinle"de bu giriş yoktur, çünkü doz saati henüz gelmemiş olabilir. Okuma sürerken yeniden basılırsa önceki okuma durur ve baştan başlar. "Standart ses" seçiliyse düğme Türkçe okur; kullanıcı okumayı kendisi istemiştir.

### Sonuçlar

- Doz metni ("1 tablet") Türkçe girildiği için İngilizce okumada doz Türkçe okunur.
- Yeni yerel paket (`expo-speech`) ve gömülü dosyalar yüzünden telefonda yeni derleme gerekir. Ses dosyası değişince de yeniden derlenmelidir.
- Ses değişikliği kaydedildikten sonra yeniden kurma başarısız olursa eski sesli hatırlatmalar bir sonraki ses değişikliğine kadar kalır; ayar yine kaydedilmiş sayılır.

## ADR-040: Atlanan doz aileye bilgi olarak

**Tarih:** 6 Aralık 2026 · **Durum:** Kabul edildi

### Bağlam

- Hasta "Bu dozu atla" ile bilerek dozu atlayabiliyor (ADR-032). Aile bunu yalnızca panelde dozun durumunda ("Atlandı") görüyordu; "Son uyarılar"da iz kalmıyordu.
- Atlama bir hata veya tehlike değildir; hastanın kararıdır. Kırmızı kart veya e-posta aileyi gereksiz yere telaşlandırır (ADR-028).

### Karar

- **Olay türü:** `family_alerts.kind` için yeni değer `skipped`. Sunucu görevi (`DoseAlertDetector`) atlanan doz için bu olayı üretir; saatinden önce atlanan doz da kayıt sunucuya ulaşınca hemen bildirilir. Onay anı taşınmaz (`taken_at` boş). Migration: `20261206120000_skipped_alerts.sql`.
- **Kanal:** Yalnızca panel. Kural `EmailChannel.isEnabledFor` içinde: atlanan doz için e-posta kanalı kapalıdır. Bunun için kanal arayüzü uyarıyı da alır (`isEnabledFor(recipient, alert)`). Günlük e-posta sayacı artmaz.
- **Görünüm:** "Son uyarılar"da gri bilgi kartı (`Banner` için yeni `neutral` tonu, bilgi simgesi): başlık "Doz atlandı", cümle "Murat 19:00 Şeker ilacı dozunu atladı." "Gördüm" diğer uyarılardaki gibi kartı kapatır.

### Sonuçlar

- Hasta atladıktan sonra "Geri al"a basarsa, görev o arada çalıştıysa kart panelde kalır; aile "Gördüm" ile kapatır. Çok erken uyarısında da durum aynıdır.
- Yeni türü okuyamayan eski uygulama sürümü bu satırı atlar ve kayda yazar (`parseFamilyAlertRow`); çökme olmaz.

## ADR-041: Tahlillerim: veri, erişim ve çevrimdışı çalışma

**Tarih:** 6 Aralık 2026 · **Durum:** Kabul edildi (7 Aralık 2026'da uygulandı)

### Bağlam

- Yaşlı kullanıcılar tahlil sonuçlarını kâğıtta saklıyor; doktora giderken bulamıyor, aileyle paylaşamıyor. Yol haritasının 5. parçası bunu telefonda toplamaktır (`docs/tur5-plan.md`).
- Tahlil sağlık verisidir. Uygulama tavsiye vermez ve değer yorumlamaz (ADR-008, ADR-028); yanlış okunan bir değer yaşlıyı yanıltabilir.
- Rızası olmayan kullanıcı da uygulamayı tam kullanabilmelidir (ADR-021). Hastane bekleme salonunda internet olmayabilir.

### Karar

- **Yalnızca dosya ve kullanıcının yazdığı bilgi:** başlık, tür (kan, idrar, görüntüleme, diğer), tarih, yer, not ve 1–10 sayfa (fotoğraf veya PDF). Değer, birim veya "normal aralık" alanı yoktur; OCR ve yapay zekâ yoktur. Liste ekranında "Uygulama tahlil sonuçlarınızı okumaz ve yorumlamaz" notu her zaman yazar. dependency-cruiser tahlil koduna metin okuma kütüphanesi girmesini engeller.
- **Telefon önce yazar (ADR-022):** tahliller kullanıcıya özel `labResults` anahtarında, dosyalar `Paths.document/labs/<tahlil>/` altındadır (kayıtta dosya adı, yol değil). Fotoğraf 2048 piksele küçültülür ve 320 piksellik küçük resmi üretilir (ADR-042).
- **Rıza varsa sunucuya da gider:** `OfflineFirstLabResultRepository` değişikliği kuyruğa (`labResult`, `labResultDeleted`) ekler. `LabSync` önce dosyaları özel `lab-files` kovasına, sonra satırı `lab_results` tablosuna yazar; aileden gelen değişiklikleri imleçle (`server_updated_at`) alır. Son yazan kazanır (`StaleLabWriteError`). Gönderilemeyen tahlil (örneğin kota) kuyrukta kalır, ilaç ve doz eşitlemesini durdurmaz. Gönderilmemiş tahlilin kartında "Gönderilmedi" yazar.
- **Roller:** Standart dördüncü sekmeden, Sade ana ekrandaki düğmeden açar; Sade yalnızca fotoğraf ekler (PDF yok). Aile üyesi Aile Paneli'ndeki "Tahliller" düğmesiyle yakınının bütün tahlillerini görür, yakını için ekler; yakınının bütün tahlillerini değiştirir ve siler (7 Aralık güncellemesi, aşağıda). Aile tarafında kuyruk yoktur; ekleme ve değiştirme internet ister (ADR-025). Aile telefonunda dosya kalıcı tutulmaz (ADR-043).
- **Erişim (RLS):** satırlar ve dosyalar yalnızca sahibe ve bağlı aileye görünür. Yazmak için sahibin geçerli rızası gerekir; silmede rıza aranmaz. Migration: `20261206150000_lab_results.sql`.
- **Açma ve paylaşma:** fotoğraf tam ekranda yakınlaştırılarak okunur; PDF telefonun kendi görüntüleyicisinde açılır (`File.preview`; iOS'ta QuickLook, Android'de PDF okuyucu). Birden çok fotoğraflı tahlil başlık ve tarihle tek PDF olarak paylaşılır.
- **Silme:** rıza geri alınınca ve hesap silinince sunucudaki tahlil dosyaları da silinir; dosyalar silinemezse veri de silinmez (ADR-042). Rıza yeniden verilince telefondaki dosyalar baştan yüklenir.

### Sonuçlar

- Rızasız kullanıcı tahlillerini yalnızca kendi telefonunda saklar; telefon kaybolursa tahliller de gider. Rıza ekranı bunu söyler.
- Aileden gelen tahlilin dosyası hastanın telefonuna inmez; açılınca imzalı adresle sunucudan gelir ve internet ister.
- **Bilinen kısıt, CDN önbelleği:** Supabase, imzalı adresle bir kez istenen dosyayı CDN'de önbelleğe alır. Dosya kovadan silinse de o adres süresi dolana kadar (uygulamada en fazla 1 saat) dosyayı döndürebilir; hiç istenmemiş adresler hemen `400` döner. Hesap silme testi bunu gerçek sunucuda gösterdi. İmzalı adres yalnızca o telefonda ve oturumda bilinir; ürün aşamasında süre kısaltılabilir.
- Kota istemcinin bildirdiği boyuta dayanır (ADR-042, bilinen kısıt).

### Güncelleme (7 Aralık 2026): elle denemeden sonra

- **Aile bütün tahlilleri değiştirir ve siler.** İlk kuralda aile yalnızca kendi eklediğini değiştirebiliyordu. Telefonda elle denemeden sonra kural değiştirildi; ilaçlarda da aile, yakınının bütün ilaçlarını düzenleyebiliyor (ADR-025). Aile artık bağlı olduğu kişinin bütün tahlillerini değiştirip silebilir; internet şartı kalır. Başkasının eklediği tahlili silerken onay penceresi kimin eklediğini söyler: "Bu tahlili Fatma Bulut ekledi. Silinsin mi?" (başka bir aile üyesininkinde "başka bir aile üyesi"). RLS: satırda ve `lab-files` klasöründe "ekleyen aile" şartı kaldırıldı (`can_change_lab_folder` artık yalnızca bağlılığa bakar). Yazmak için yine kişinin rızası gerekir.
- **Değişiklikler canlı gelir.** Aile bir tahlili silince hastanın telefonu bunu ancak açılışta veya öne gelince öğreniyordu. `lab_results` Realtime yayınına eklendi; hastanın telefonu değişiklikte eşitler, aile listesi sunucudan yeniden okunur.
- **Birden çok tür.** Bir tahlil hem kan hem idrar olabilir: `kind` tek değerden `kinds text[]` dizisine döndü (1–4 tür, tekrarsız, sabit sırada). Var olan kayıtlar tek öğeli diziye taşınır; telefondaki eski kayıtlar da okunurken çevrilir.
- **Tarih alanı ve arama.** Tarih tek alana rakamla yazılır (07.12.2026), "Bugün" düğmesi vardır; arama başlıkta, türlerin adında ve notta yapılır.
- Migration: `20261207120000_lab_family_edit_and_kinds.sql`.

## ADR-042: Tahlil dosyalarının boyutu, kotası ve temizliği

**Tarih:** 6 Aralık 2026 · **Durum:** Kabul edildi

### Bağlam

- Supabase ücretsiz planında 1 GB depolama ve 5 GB trafik vardır. Tahlil fotoğrafları ilaç fotoğraflarından büyüktür, PDF'ler daha da büyük olabilir.
- Sayfalar önce kovaya, sonra satır sunucuya yazılır (ADR-041). Arada kalan her iş kovada sahipsiz (yetim) dosya bırakabilir.

### Karar

- **Boyut:** Fotoğraf telefonda en uzun kenarı 2048 piksel ve JPEG %75 olarak kaydedilir; küçük resim 320 piksel. Dosya başına en fazla 10 MB, tahlil başına en fazla 10 sayfa.
- **Kota:** Kişi başına en fazla 200 tahlil ve 100 MB. Telefon kaydetmeden önce denetler (`labLimitProblem`); sunucuda `lab_results_before_write` tetikleyicisi aynı sınırı uygular (`lab_too_many`, `lab_quota`). Migration: `20261206150000_lab_results.sql`.
- **Kova:** Özel `lab-files` kovası; dosya başına 10 MB, yalnızca `image/jpeg` ve `application/pdf`.

### Bilinen kısıt: kota istemcinin bildirdiği boyuta dayanır

- Tetikleyici kotayı satırdaki `files[].size_bytes` değerlerinden hesaplar. Bu değeri telefon yazar; sunucu kovadaki gerçek dosya boyutuyla karşılaştırmaz.
- Değiştirilmiş bir istemci küçük boyut bildirerek 100 MB'ı aşabilir. Aşımın üst sınırı kovanın kendisi tarafından konur: her dosya en fazla 10 MB, her tahlil en fazla 10 dosya ve kişi başına 200 tahlil. Kovaya yalnızca sahip ve bağlı aile yazabilir (RLS).
- Gerçek boyutu denetlemek için `storage.objects.metadata->>'size'` okunabilir. Ancak dosya satırdan önce yüklendiği için tetikleyici anında dosya henüz bulunmayabilir; bu yüzden prototipte yapılmadı. Ürün aşamasında kotayı kovadaki gerçek toplamdan hesaplayan bir sunucu görevi eklenmelidir.

### Yetim dosya temizliği

`LabFileSync` (telefon) üç katmanda temizler:

1. **Telafi:** Bir tahlilin sayfaları yüklenirken biri başarısız olursa o denemede yüklenenler hemen silinir, sonra hata yeniden fırlatılır. Kuyruktaki giriş kalır ve sonraki eşitlemede baştan denenir.
2. **Satırdan sonra:** Satır yazılınca tahlilin klasöründe satırda olmayan dosyalar silinir: kaldırılan sayfalar ve önceki yarım denemelerin kalıntıları.
3. **Süpürme:** Uygulama yükleme sırasında kapanırsa telafi çalışamaz. Hastanın telefonu günde en fazla bir kez kendi klasörünü tarar. Silinmemiş bir satırı olmayan, kuyrukta da beklemeyen ve 24 saatten eski dosyalar silinir. 24 saat, ailenin o anda sürmekte olan yüklemesini korur.

- **Tek tahlil silme:** Satır `deleted_at` ile silinir, ardından tahlilin klasörü kovadan silinir. Klasör silinemezse süpürme sonraki gün temizler, çünkü silinmiş satır "satırı yok" sayılır.

### Sonuçlar

- Kota taşması ancak değiştirilmiş istemciyle ve sınırlı miktarda mümkündür. Yetim dosyalar en geç bir gün sonra silinir.
- Süpürme yalnızca sahip oturum açtığında çalışır. Hiç giriş yapmayan hastanın klasöründeki yetimleri hesap silme temizler (ADR-037).

## ADR-043: Aile telefonunda tahlil dosyaları kalıcı tutulmaz

**Tarih:** 7 Aralık 2026 · **Durum:** Kabul edildi

### Bağlam

- Aile üyesi yakını için tahlil ekleyebilir ve yakınının tahlillerini açabilir (ADR-041). Eklenen fotoğraf önce aile telefonuna yazılır (küçültme, küçük resim), sonra sunucuya yüklenir. Açılan veya paylaşılan sayfa da telefona indirilmek zorundadır, çünkü görüntüleyici ve paylaşma yerel dosya ister.
- Tahlil, hastanın sağlık verisidir (KVKK, özel nitelikli kişisel veri). Aile telefonunda süresiz durması, bağlantı kaldırıldıktan veya hesap değiştikten sonra da erişilebilir kalması demektir.
- Seçenekler: (A) yüklemeden sonra kopya silinir, açılan dosya geçici önbelleğe iner; (B) kopya aile telefonunda kalır, açılış hızlı olur.

### Karar

A seçildi (7 Aralık 2026).

- **Ekleme:** `FamilyLabResultRepository` (Decorator) sunucu deposunu sarar. Kayıt sunucuya yazılınca tahlilin aile telefonundaki klasörü (`Paths.document/labs/<tahlil>/`) silinir; ekrandaki kayıtta telefondaki dosya adları boşaltılır, sunucu yolları kalır. Yükleme başarısızsa kopyayı `LabResultService` siler (yarım tahlil kalmaz). Bunun için `LabResultRepository.save` kaydedilen hâli dönebilir.
- **Açma ve paylaşma:** Sayfa imzalı adresle `lab-files` kovasından `Paths.cache/labs/` altına indirilir.
- **Önbellek temizliği (`LabFileCache`):** uygulama açılışında 24 saatten eski dosyalar; çıkışta ve hesap değişiminde (`AccountSession`) klasörün tamamı silinir. Silme hatası uygulamayı durdurmaz, kayda yazılır.
- Hastanın kendi telefonundaki dosyalar (`Paths.document/labs/`) bu karardan etkilenmez; onlar hastanın kendi verisidir ve rızasız da tek kopyadır.

### Sonuçlar

- Aile her açılışta dosyayı yeniden indirir; internet gerekir ve trafik biraz artar (dosya başına en fazla 10 MB; ADR-042). Küçük resimler `expo-image` disk önbelleğinden gelir.
- İşletim sistemi `Paths.cache`'i yer daralınca kendisi de boşaltabilir; bu yalnızca yeniden indirmeye yol açar.
- Bağlantı kaldırılınca aile sunucudaki dosyaları göremez (RLS); telefonda en fazla 24 saatlik önbellek kalır, o da sonraki açılışta silinir.

## ADR-044: Tek tarih alanı ve ortak tahlil formu

**Tarih:** 8 Aralık 2026 · **Durum:** Kabul edildi; ADR-035'teki "± gün/ay" adımlayıcısının yerini alır

### Bağlam

- 7 Aralık'ta tahlil tarihi rakamla yazılan tek alana geçti (ADR-041 güncellemesi). Telefonda denemede aile panelindeki tahlil ekleme ve Sade'deki tahlil düzenleme ekranı eski görünümde göründü.
- Ekran envanteri (8 Aralık): dört tahlil yolu da `LabAddScreen` ya da `LabEditScreen` kullanıyordu; ama Sade düzenleme Sade'ye göre değil, normal yazılı tam formla açılıyordu. Doktor raporunun özel dönemi hâlâ eski `DateStepper` (± 1 gün / ± 1 ay) ile seçiliyordu. Telefondaki eski tahlil görünümü, 7 Aralık'tan önce derlenmiş paketten geliyordu. İlaç ekranlarında tarih seçimi yoktur (süre gün sayısıyla, günler hafta düğmeleriyle seçilir).

### Karar

- **Tek tarih alanı:** `components/form/date-field.tsx` (`DateField`): rakam yazılır, noktalar kendiliğinden eklenir, yanında "Bugün" düğmesi; Sade'de büyük yazı. Durumu `useDateText` kancası tutar; doğrulama `validation/date-input.ts` (`dateInputError`). Tahlil tarihi ve raporun başlangıç/bitiş tarihi aynı alanı kullanır.
- **Tek tahlil formu:** `components/labs/lab-form.tsx` (`LabForm`). Hasta Standart, hasta Sade ve aile; ekle ve düzenle ekranlarının hepsi bu formu çizer. Sade yalnızca yazı boyutu ve alan sayısıyla ayrılır (büyük yazılı tarih; tür, başlık, yer, not yok); doğrulama ve kaydetme aynıdır. Sade düzenlemede diğer bilgiler korunur.
- **Geri gelmesin:** `DateStepper`, `LabDateField` ve `LabInfoFields` silindi. ESLint `no-restricted-imports` eski dosyaları ve takvim seçici paketlerini, `no-restricted-syntax` bu adlarla yeni bileşen yazmayı yasaklar; `src/__tests__/date-field-rule.test.ts` kuralı kilitler. knip kullanılmayan bileşen dosyasını zaten yakalar.
- **Testler:** ekran testleri her tahlil ekle/düzenle yolunun (`tahlil/ekle`, `tahlil/[id]/duzenle` Standart ve Sade; `yakin/.../ekle`, `yakin/.../duzenle`) `lab-form`'u ve ortak tarih alanını çizdiğini, eski gün/ay düğmelerinin olmadığını doğrular.

### Sonuçlar

- Tarih kuralı tek yerde değişir; yeni bir tarih ekranı `DateField` ile başlar.
- Raporda uzak tarihe gitmek tek yazımla olur; yarım veya takvimde olmayan tarihte "PDF oluştur" pasiftir.
- "Bugün" düğmesinin sesli etiketi alanın adından kurulur ("Bitiş tarihini bugün yap"); bu yüzden etiket "… tarihi" ile biter (tip denetimi zorlar).

## ADR-045: Bildirim tercihleri: uyarı türü ve ilaç başına ayar

**Tarih:** 8 Aralık 2026 · **Durum:** Kabul edildi, uygulandı (migration sunucuda; 8 Aralık'ta güncellendi: aile de ilaç ayarını değiştirebilir). ADR-039'daki "Bildirim sesi" seçiminin yerini alır.

### Bağlam

- ADR-039 tek soru sordu: "Bildirim sesi" (Türkçe, English, Standart). Ses, açıkken okuma ve dil aynı seçime bağlıydı. Sessiz bildirim ve hatırlatmayı kapatma seçeneği yoktu.
- Bazı ilaçlar (örneğin gerektiğinde alınanlar) için hatırlatma istenmiyor ya da sessiz isteniyor.
- Hatırlatmayı kapatan hastanın ailesi bunu bilmeli.

### Karar

- **Genel soru:** "İlaç vaktinde nasıl uyarılmak istersiniz?" Dört büyük kart var: Sesli uyarı ("İlaç vakti"), Normal bildirim sesi, Sessiz (yalnızca mesaj), Hatırlatma istemiyorum. Sesli ve normal seste "Dinle" düğmesi örnek bir bildirim gönderir (`onizleme-*`). Gerçek bildirim sesi yalnızca bildirimle çalınabildiği için önizleme de bildirimdir. Türkçe/English seçimi yalnızca Sesli uyarı seçiliyken görünür.
- **Ayrı anahtarlar:** "Uygulama açıkken sesli okuma" ve "30 dk sonra ikinci hatırlatma".
- **Varsayılan:** Sade modda Sesli uyarı ve açıkken okuma; diğer rollerde Normal bildirim sesi. Kayıt yoksa rol profil önbelleğinden okunur.
- **Eski seçim korunur:** Türkçe ve English seçenekleri Sesli uyarıya o dille ve açıkken okuma açık olarak taşınır. Standart ses Normal bildirim sesine taşınır, okuma kapalı kalır. Ses alanı olmayan eski kayıt Türkçe sesli uyarı olur.
- **İlaç başına ayar:** `Medication.reminder`, değerleri `general`, `silent` ve `off`. İlaç eklerken ve düzenlerken özet adımındaki "Bu ilaç için" kartıyla seçilir; varsayılan Genel ayar. Aile de yakınının ilacında aynı kartı görür ve değiştirebilir: aile ilacı zaten ekleyip silebildiği için ayrı bir yasak tutarsız olurdu. Etkin uyarıyı `doseAlertOf` belirler: genel kapalıysa hiçbir ilaç uyarmaz; ilaç ayarı genel ayarı yalnızca daraltır.
- **Kurallar:**
  - "Tekrar almayın" ilaç başına ayardan etkilenmez; genel ayar kapalıysa o da gelmez. Genel ayar sessizse sessiz gelir, değilse telefonun sesiyle gelir.
  - Hatırlatması kapalı ilaçlar `ReminderPlanner`'ın 60 bildirimlik bütçesine girmez.
  - Kullanıcı ertelemeyi kendisi istediği için hatırlatması kapalı ilaçta erteleme normal sesle gelir.
  - Açıkken okuma, sessiz ve kapalı ilaçta yapılmaz.
- **Onay:** "Hatırlatma istemiyorum" seçilince "İlaç vaktinde uyarı almazsınız. Kaçırılan dozlar yine ailenize bildirilir." uyarısı çıkar. Standart'ta telefonun onay penceresi açılır. Sade'de onay ekranın ortasında açılan pencerede gösterilir: kırmızı çerçeve, büyük yazı ve iki büyük düğme (10 Aralık: önce ekranın içindeydi, listenin altında kalıp görünmüyordu).
- **Android:** sessiz için ayrı kanal açılır (`ilac-hatirlatma-sessiz`; ses ve titreşim yok). Normal ses eski `ilac-hatirlatma` kanalını kullanmaya devam eder.
- **Aile paneli:** genel ayar kapalıysa hastanın adıyla "Fatma Bulut ilaç hatırlatmalarını kapattı. Kaçırılan dozları size yine bildiririz." yazar. Hatırlatması kapalı ilaçlar adlarıyla yazılır. Sabit akrabalık sözcüğü ("Annem") kullanılmaz; aynı ilişkiden birden çok yakın olabilir.
- **Sunucu:** migration `20261208120000_reminder_preferences.sql` iki sütun ekler:
  - `medications.reminder`: `not null`, varsayılan `general`, kısıt `medications_reminder_check` (`general`, `silent`, `off`). Yeni RLS kuralı ya da tetikleyici yok; mevcut `medications` politikaları geçerlidir (sahip ve bağlı aile yazar).
  - `device_status.reminder_mode`: boş olabilir (eski uygulama yazmaz), kısıt `device_status_reminder_mode_check` (`voice`, `sound`, `silent`, `off`). Mevcut politikalar: sahip yazar, bağlı aile okur.
- **Eşitleme:** ilaç satırı `reminder`'ı taşır (`toMedicationRow`, `parseMedicationRow`; bilinmeyen değer `general`). `NotificationService` her plan kurulumunda genel ayarı kapsamla birlikte bildirir, `DeviceStatusReporter` onu `reminder_mode` olarak yazar (bilinmiyorsa sütunu göndermez). Aile tarafında `parseDeviceStatusRow` satırı zod ile okur; bilinmeyen değer `null`.

### Sonuçlar

- Kaçırılan doz bildirimi sunucuda çalıştığı için hatırlatmalar kapalıyken de aileye gider.
- Yeni Android kanalı ve önizleme için yeni geliştirme derlemesi gerekmez; kanal açılışta kurulur.
- Aile ilaç başına ayarı değiştirebilir, telefonun genel ayarını değiştiremez (`device_status`'a yalnızca sahip yazar). Kurallar RLS testleriyle kilitlidir.

## ADR-046: Büyük yazıda kelime ortadan bölünmez

**Tarih:** 10 Aralık 2026 · **Durum:** Kabul edildi, uygulandı.

### Bağlam

- Elle testte (D1) Aile Paneli'nde üç düğme yan yana sığmadı; kelimeler ortadan bölündü ("İla-ç ekl-e", "Ta-hlil-ler"). Doz satırında ilaç adı ve zamanlama, ikon ile durum etiketinin arasında çok dar bir sütunda kaldı.
- En dar telefonda (360pt) kart içi genişlik 280pt'tir. Eski üç düğmeli satırda düğme yazısına yaklaşık 17pt kalıyordu; "İlaç" tek başına 31pt'tir.
- iOS'un en büyük erişilebilirlik boyunda gövde yazısı üç katına çıkar (18pt → yaklaşık 56pt). Bu boyda "Hatırlatmaları" gibi bir kelime hiçbir telefona sığmaz.

### Karar

- **Büyüme sınırı:** `AppText`, telefonun yazı boyu ayarıyla en fazla 1,6 kat büyür (iOS'ta ilk erişilebilirlik boyu kadar). Büyütmeyle hiçbir yazı 30pt'yi geçmez; başlık boyundaki yazılar büyümez (`constants/layout.ts`, `maxFontScaleOf`). Bileşende verilen `maxFontSizeMultiplier` önceliklidir.
- **Dar yerde alt alta:** Yan yana dizilim yalnızca yazı ölçeği 1,3'e kadar sürer (`SIDE_BY_SIDE_MAX_FONT_SCALE`). Üstünde kişi kartındaki iki düğme, Bugün'deki doz kartında ve İlaçlarım'daki ilaç kartında fotoğraf ile yazılar alt alta geçer (`useFontScale`).
- **Kişi kartı:** "İlaç ekle" tam genişlikte. Altında "İlaçları yönet" ve "Tahliller" yan yana durur; "Tahliller"in ikonu kaldırıldı, yoksa varsayılan boyda bile sığmıyordu. Doz satırında üstte saat ve durum etiketi, altta tam genişlikte ilaç adı ve zamanlama yer alır.
- **Tahlillerim ızgarası:** Standart'ta yazı ölçeği 1,1'e kadar iki sütun gösterilir. Sade'de ızgara her zaman tek sütundur, çünkü 20pt "Gönderilmedi" 360pt'lik telefonda varsayılan boyda bile yarım sütuna sığmaz.
- **Doğrulama:** Jest'te yazı çizilmez. `constants/__tests__/text-fit.test.ts` kelime genişliğini Inter'in kendi ölçüleriyle hesaplar. Test `src/app` ve `src/components` altındaki sabit metinleri tarar: her düğme kelimesi en büyük boyda tam genişlikteki ikonlu düğmeye, her metin kelimesi kartın içine sığmalıdır. Yan yana dizilim eşikleri de aynı testte denetlenir.

### Sonuçlar

- Kullanıcının girdiği metinler (ilaç ve tahlil adları) taranamaz. Çok uzun tek kelimelik bir ad en büyük boyda yine bölünebilir.
- 1,6 kattan büyük yazı isteyen kullanıcıya daha büyük yazı gösterilmez. Gövde yazısı zaten 18pt, Sade'de 20pt'dir.

## ADR-047: Kod dondurması: yapay zekâ ile ilaç bilgisi gelecek çalışma

**Tarih:** 24 Aralık 2026 · **Durum:** Kabul edildi (gelecek çalışma). Yol haritasındaki 4. parçanın yerini alır.

### Bağlam

- Sunum öncesi kod donduruldu. 4. parça (kullanma talimatından dört kritik bilgi, ADR-028) bu dönemde yapılmayacak.
- İlaç kartında "İlaç bilgisi" düğmesi vardı; basınca yalnızca "Yakında" uyarısı açılıyordu. Çalışmayan bir düğme yaşlı kullanıcıyı yanıltır ve uygulamanın bitmemiş olduğu izlenimini verir.
- Proje adı "İlaç Takip ve Aile Bilgilendirme Sistemi" oldu; adında yapay zekâ yok.

### Karar

- İlaç kartından "İlaç bilgisi" düğmesi ve "Yakında" uyarısı kaldırıldı. Kartta "Düzenle" ve "Sil" kaldı.
- Ayarlar satırının `soon` ("Yakında") özelliği silindi; kullanan ekran kalmamıştı.
- Aydınlatma Metni'ndeki "Taslak" etiketi kaldırıldı.
- Kullanıcıya görünen metinde yapay zekâdan söz edilmez. `src/__tests__/no-ai-copy.test.ts` `src/app`, `src/components`, `src/constants` ve `app.json`'u tarar.
- Ayarlar'daki "Yazı boyutu" ve "Uygulama hakkında" satırları artık kısa bir bilgi penceresi açıyor (yalnızca "Tamam" düğmesi). Yazı boyutu penceresindeki 1,6 kat sınırı `constants/layout.ts`'teki `MAX_FONT_SCALE`'den gelir (ADR-046).

### Sonuçlar

- Yapay zekâ ile ilaç bilgisi gelecek çalışmadır. ADR-028'deki ilkeler (yalnızca talimattan alıntı, bulamazsa "bulunamadı", kullanıcı onayı olmadan kayıt yok, tıbbi yorum yok) o çalışmaya da uygulanır. Düğme geri geldiğinde, ilaç kartına bu kurala uyan bir ekranla birlikte eklenir.
- Claude API anahtarının uygulamaya girmeyeceği kuralı (`config.ts`) yerinde kalır.

## ADR-048: Arayüz metni yazım kuralı ve tek ad

**Tarih:** 25 Aralık 2026 · **Durum:** Kabul edildi.

### Bağlam

- Metinler farklı zamanlarda yazıldı. Bazı başlıklar her kelimesi büyük harfle ("Aydınlatma Metni"), Ayarlar'ın bölüm adları tamamen büyük harfle ("SAĞLIK VERİSİ VE AİLE") yazılmıştı. Büyük harfli metin yaşlı kullanıcı için daha zor okunur.
- Tırnaklar karışıktı ("Paylaş", 'Atlandı', “Ailemi bağla”). Kimi başlıklar noktayla bitiyor, kimi tam cümle noktasız kalıyordu.
- Aynı şey farklı adlarla geçiyordu: Aile panelindeki "Tahliller" düğmesi "Murat tahlilleri" ekranını açıyordu; "Rapor oluştur" düğmesi "Doktor için rapor" ile aynı ekrandı; "Yakınımı bağla" düğmesi "Kodla bağlan" başlıklı ekranı açıyordu.

### Karar

- **Cümle düzeni:** Yalnız ilk harf büyük. Özel adlar, KVKK ve PDF gibi kısaltmalar, ay ve gün adları ile cümle içinde anılan ekran adları (Ayarlar, Bugün, İlaçlarım…) büyük harfle başlar.
- **Nokta:** Düğme ve başlıkta nokta yok; tam cümlede nokta (ya da soru, ünlem) var.
- **Tırnak ve biçim:** Tırnak “ ”; saat 08:30; kişi adına gelen ek kesmeyle (Murat'ın).
- **Tek ad:** "Tahlilleri yönet" ("İlaçları yönet" ile koşut), "Doktor için rapor", "Yakınımı bağla", "Aydınlatma metni".
- **Kilit:** `src/test-utils/ui-copy.ts` kullanıcıya görünen metinleri TypeScript derleyicisiyle kaynaktan çıkarır. Bunlar JSX metni, `label` ve `title` gibi özellikler, uyarı pencereleri, hata iletileri, bildirim, e-posta ve PDF şablonlarıdır. `src/__tests__/ui-copy.test.ts` her metni `test-utils/copy-style.ts`'teki kurala, düğme ve başlıkları da tek ad listesine göre denetler; `app.json` izin metinlerini de tarar. Günlük iletileri ve geliştirici hataları taranmaz.
- **Tablo:** `docs/arayuz-metinleri.md`, bütün metinlerin tek tablosudur ve `npm run metinler` ile üretilir.

### Sonuçlar

- Yeni bir metin kurala uymazsa `npm run kontrol` başarısız olur. Yeni bir özel ad ya da kısaltma `copy-style.ts`'teki listeye eklenir.
- Kural, kullanıcının girdiği metinleri (ilaç adı, tahlil başlığı) denetlemez.
- Bir metnin düğme mi cümle mi olduğu yerinden çıkarılır (`label`, `title` → düğme/başlık; `message`, `body`, `userMessage`, `Alert.alert` iletisi → cümle). `detail` ve `subtitle` gibi ara türlerde yalnızca büyük harf, tırnak, saat ve ek kuralı uygulanır.

