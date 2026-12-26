# İlerleme

**Son güncelleme:** 26 Aralık 2026

## Bugün Tamamlananlar (25-26 Aralık)

### v1.0.1: metin düzeni ve yerleşim (ADR-048, dal `fix/metin-duzeni`)

- **Arayüz metinleri:** 1012 metin tek tabloda (`docs/arayuz-metinleri.md`, `npm run metinler`). Cümle düzeni, düğme ve başlıkta nokta yok, tam cümlede nokta, Türkçe tırnak, saat 08:30, ek kesmeyle. Aynı şey her yerde aynı adla ("Tahlilleri yönet", "Doktor için rapor", "Yakınımı bağla", "Aydınlatma metni"). Kural `ui-copy.test.ts` ile kilitli.
- **Yerleşim (TDD):** Aile panelindeki kişi kartında iki düğme alt alta. Yazı kutularının boyunu uygulama hesaplıyor, en çok 1,6 kat. iOS `maxFontSizeMultiplier`'ı her kutuda uygulamıyordu: en büyük yazıda "Şifreniz", yazılan ad ve tarih sınırsız büyüyor, tarih "2..." diye kesiliyordu.
- **Maestro:** A8, B3, v1.0 ve D1 akışları; bütün ekranların normal ve en büyük yazı boyunda görüntüsü (`app/e2e/hepsi.mjs ekranlar`, `docs/ekran-goruntuleri/tum-ekranlar/`). Ayrı test simülatörü kullanılır (gerçek hesabın açık olduğu simülatöre dokunulmaz).
- **Rapor görüntüleri:** 10 ekran, gerçekçi örnek veriyle (`app/e2e/rapor-verisi.mjs kur|cihaz|temizle`), `docs/ekran-goruntuleri/rapor/`. E-posta adresi görüntülerde karartıldı.
- **v1.0.2 (TDD):** Hesap oluştur ekranına geri düğmesi (rol seçimine döner); Kullanım biçimi kaydedilince Ayarlar'a dönüş ve kısa onay; form ekranlarında geri düğmesi başlıkla aynı satırda (`FormScreen`, tarama: geri düğmeli diğer bütün ekranlar `ScreenHeader` kullanıyor); "Yalnızca aile panelinde" metni.
- **Metro dersi:** Uzun açık kalan Metro'nun dosya izleyicisi değişiklikleri kaçırdı; yazı kutusu düzeltmesi telefona gitmedi ve görüntüler yanılttı. Ekran testinden önce `npx expo start --dev-client --clear`.
- **v1.0.3 (TDD):** Hoş geldiniz, Hesap oluştur ve Giriş ekranlarındaki tek satırlık "soru · bağlantı" yerine kısa soru ve tam genişlikte çerçeveli düğme. Jest'e `@/assets` eşlemesi eklendi (tsconfig'teki yol; Hoş geldiniz ekranı testte açılabilsin diye).
- **v1.0.4 (TDD):** Hoş geldiniz ekranı normal yazıda tek ekrana sığar (iPhone 18 Pro ve iPhone SE simülatöründe görüntüyle doğrulandı). Logo 56pt ve başlığın yanında; büyük yazıda alt alta. Rol kartlarının iç boşlukları azaldı (Kullanım biçimi ekranı da aynı kartları kullanır). 700pt'den kısa ekranda tanıtım cümlesi gizlenir.
- **Etiketler:** `v1.0.1`, `v1.0.2`, `v1.0.3` ve `v1.0.4` (26 Aralık).

## Önceki Tamamlananlar (24 Aralık)

### Kod dondurması ve v1.0 (ADR-047)

- **Karar:** 4. parça (yapay zekâ ile ilaç bilgisi) bu dönem yapılmayacak; gelecek çalışma. Proje adı "İlaç Takip ve Aile Bilgilendirme Sistemi".
- **Birleştirme:** `feature/tur5-tahliller` main'e birleştirildi (ileri sarma, 55 commit), etiket `v0.7-tur5`.
- **`fix/sunum-hazirlik` (TDD):**
  - İlaç kartından "İlaç bilgisi / Yakında" düğmesi kaldırıldı.
  - KVKK ekranındaki "Taslak" etiketi kaldırıldı.
  - `SettingsRow`'un kullanılmayan `soon` özelliği silindi.
  - "Yazı boyutu" ve "Uygulama hakkında" satırları basılınca bilgi penceresi açıyor (`ConfirmDialog`'da `showCancel={false}`, metinler `constants/about.ts`'te).
  - Kullanıcıya görünen metinde ve `app.json`'da "yapay zekâ" yoktu. Bunu `no-ai-copy.test.ts` kilitliyor.
- **Testler:** Jest 1695, kapsam %97.
- **Etiket:** `v1.0`.

## Önceki Tamamlananlar (10 Aralık)

### Elle test düzeltmeleri (dal `feature/tur5-tahliller`, TDD: her biri kırmızı → yeşil)

- **A5 + A10b, bağlantı:** Bağlantı durumunun tek kaynağı artık `ConnectivityMonitor` (`connectivity`). Üç kök neden vardı:
  - `onReconnect` "çevrimiçi" varsayımıyla başlıyordu; çevrimdışı açılışta geri geliş hiç bildirilmiyordu.
  - Her ekran yalnızca NWPathMonitor olayına güveniyordu. iOS bu olayı askıdaki uygulamaya, simülatör de bağlantı geri gelince teslim etmeyebiliyor.
  - Geri gelişte `run()`, çevrimdışıyken başlamış eşitlemeye katılıyordu.
  - Şimdi her olayda, öne gelişte ve çevrimdışıyken 5 saniyede bir durum taze okunuyor. Geri gelişte `requestRun` çalışıyor ve Aile Paneli verisi yeniden okunuyor.
- **A8:** Expo Router, düzen dosyasına odaktaki ekranın parametrelerini veriyor; tahlil detayına geçince `ad` boş geliyordu. `FamilyMemberProvider` aynı yakın için son bilinen adı koruyor.
- **A10:** Çevrimdışı uyarısı tahlil detayının en üstünde (önce sayfaların altında, ekran dışındaydı). Düzenleme ekranında da uyarı çıkıyor ve "Kaydet" kapanıyor.
- **B3:** Sade onayı listenin içinde, son seçeneğin altında kalıyordu; artık ortada açılan büyük pencerede. Standart'ta sistem penceresi açılıyor.
- **D1:** Kelime bölünmesi düzeltildi (ADR-046). Kişi kartı düğmeleri ve doz satırı yeniden dizildi. Yazı büyütme 1,6 katla sınırlandı. Dar satırlar büyük yazıda alt alta geçiyor; Tahlillerim Sade'de tek sütun. Sabit metinlerin hepsini tarayan ölçü testi eklendi.
- **Testler:** Jest 1690 (metin taraması 370 kadar test ekledi).
- **Sırada:** telefonda (Release, Sade) ve simülatörde (aile) kısa tekrar testi; sonra main'e birleştirme.

## Bugün Tamamlananlar (8 Aralık)

### Tek tarih alanı ve ortak tahlil formu (ADR-044, dal `feature/tur5-tahliller`)

- **Envanter:** dört tahlil yolu (`tahlil/ekle`, `tahlil/[id]/duzenle`, `yakin/[kisiId]/tahliller/ekle`, `…/[id]/duzenle`) zaten `LabAddScreen`/`LabEditScreen` kullanıyordu; Sade düzenleme Sade'ye göre değildi, rapor hâlâ `DateStepper` kullanıyordu. Telefondaki eski görünüm 7 Aralık'tan önceki derlemeden geliyordu.
- **Yapılan:** ortak `DateField` + `useDateText` + `dateInputError`; bütün tahlil ekle/düzenle ekranları tek `LabForm` (Sade: büyük yazı, yalnızca tarih); rapor özel dönemi `DateField` ile (`useCustomPeriod`). `DateStepper`, `LabDateField`, `LabInfoFields`, `shiftDay` silindi; ESLint kuralı ve testi geri gelmelerini engelliyor. İlaç ekranlarında tarih seçimi yok.
- **Testler:** Jest 1260.
- **Sırada:** telefonda yeni paketle deneme (Metro'yu yeniden başlat; Release derlemesi kullanılıyorsa yeniden derle).

### Bildirim tercihleri (ADR-045, aynı dal)

- **Telefon tarafı tamam:** dört seçenekli genel uyarı, Dinle önizlemesi, dil yalnızca sesli uyarıda, iki anahtar, rol varsayılanı, eski seçimin taşınması, ilaç başına "Genel ayar / Sessiz / Hatırlatma yok", "Hatırlatma istemiyorum" onayı (Sade'de ekranda büyük), Android sessiz kanalı, kapalı ilaçlar 60'lık bütçeye girmiyor, aile paneli uyarısı.
- **Güncelleme (kullanıcı kararı):** ilaç başına ayar eklerken de görünür; aile de değiştirebilir (tetikleyici kaldırıldı); aile uyarısında hastanın adı.
- **Sunucu tamam:** migration `20261208120000_reminder_preferences.sql` uygulandı, tipler üretildi. İlaç satırı `reminder`'ı taşır; telefon `device_status.reminder_mode` yazar, aile paneli okur. `npm run test:rls` 76/76.

## Bugün Tamamlananlar (7 Aralık)

### 5. parça: Tahlillerim (dal `feature/tur5-tahliller`, plan `docs/tur5-plan.md`, ADR-041…043)

- **Telefonda tahlil (ADR-041):** başlık, tür, tarih, yer, not ve 1–10 sayfa (fotoğraf veya PDF). Standart'ta dördüncü sekme, Sade'de ana ekranın altındaki düğme (yalnızca fotoğraf). Değer okunmuyor ve yorumlanmıyor (ADR-028); dependency-cruiser tahlil koduna yapay zekâ ve OCR modülü girmesini engelliyor (kalıp aile tarafını da kapsayacak biçimde genişletildi).
- **Sunucu (ADR-041, ADR-042):** `lab_results` tablosu ve özel `lab-files` kovası; RLS, kişi başına 200 tahlil / 100 MB kota, dosya başına 10 MB. Önce dosya, sonra satır; yarım yükleme ve silinen sayfa kovadan da siliniyor; günde bir yetim süpürmesi.
- **Çevrimdışı:** kuyrukta `labResult` ve `labResultDeleted`; gönderilemeyen tahlil ilaç eşitlemesini durdurmuyor, kartında "Gönderilmedi" yazıyor.
- **Aile (ADR-043):** Aile Paneli'nde "Tahliller"; yakının tahlillerini görme, yakını için ekleme, yalnızca kendi eklediğini internet varken değiştirme. Yüklenen dosyanın aile telefonundaki kopyası siliniyor; açılan sayfalar `Paths.cache/labs/`'a iniyor; açılışta 24 saatten eskiler, çıkışta ve hesap değişiminde hepsi siliniyor.
- **Rıza ve hesap silme:** rıza geri alınınca tahlil dosyaları da siliniyor; `hesabi-sil` `lab-files` klasörlerini de boşaltıyor (7 Aralık'ta yayımlandı, gerçek projede testle doğrulandı).
- **Bulunan hata:** rıza geri alınıp yeniden verilince ilaç fotoğrafı yeniden yüklenmiyordu (eski `photoPath` kalıyordu). Önce kırmızı test, sonra düzeltme.
- **Bilinen kısıt:** imzalı adresle bir kez istenen dosya, kovadan silinse de CDN önbelleğinden adresin süresi dolana kadar (en fazla 1 saat) dönebilir (ADR-041).
- **Dokümanlar:** ADR-041 yazıldı, ADR-007'ye dört sekme notu eklendi. UML 01a, 01b, 06, 07 güncellendi; yeni sınıf diyagramı 02h (Tahlillerim). `moduler-yapi.md` kanca tablosuna tahlil kancaları eklendi.
- **Testler:** Jest 1224, Deno 17, RLS 72 (gerçek projeye karşı).
- **Elle denemeden sonra (7 Aralık akşam):** aile silince hastanın telefonunda kalan tahlil düzeltildi (Realtime, iki yön gerçek sunucuda test edildi); arama tür adında ve notta da yapılıyor; tarih rakamla yazılan tek alan ("Bugün" düğmesi, Sade'de büyük yazı); aile yakının bütün tahlillerini düzenleyip silebiliyor (kova politikası dahil); bir tahlilin birden çok türü olabiliyor. Migration `20261207120000_lab_family_edit_and_kinds.sql` uygulandı. Testler: Jest 1242, RLS 74.
- **Sırada:** telefonda elle deneme (Sade, Standart, aile; internetsiz ekleme; PDF görüntüleme), sonra `main`'e birleştirme ve `v0.7-tur5` etiketi. Kullanıcı onayı bekleniyor.

## Bugün Tamamlananlar (5 Aralık)

### 3. parça (dal `feature/tur3`, plan `docs/tur3-plan.md`, ADR-030…039)

- **Doz zamanlaması, "Geri al", çok erken sorusu (A, ADR-030):** zamanlama saklanmıyor, onay anından hesaplanıyor; 2 saatten erken onayda soru; 10 saniye soru sormadan, sonra gün içinde onayla "Geri al"; erken alınan dozun saatinde "Tekrar almayın" bildirimi.
- **İkinci hatırlatma ve bildirim ayarları (B, ADR-031):** 30 dakika sonra, varsayılan açık; Ayarlar > Bildirimler.
- **"Bu dozu atla" (C, ADR-032):** Sade ve Standart; stok değişmez, uyumda paydada.
- **Sunucu görevi (D, ADR-033):** pg_cron + Edge Function `aile-bildirimi`; kurallar uygulamadan kopyalanıyor (`npm run paylas`); hastanın saat dilimi (`WallClock`).
- **Kanallar ve e-posta (E–F, ADR-034):** panel ("Son uyarılar", "Gördüm") ve e-posta (Resend); yarım kalan dağıtım sonraki çalışmada tamamlanıyor, başarısız e-posta 3 kez deneniyor. Resend anahtarı 6 Aralık'ta girildi.
- **Doktor için PDF raporu (G, ADR-035):** 7 gün, 30 gün, 3 ay veya özel dönem; alınan, kaçırılan, atlanan sayıları ayrı; aile de oluşturabiliyor.
- **Silinen ilacın dozları Geçmiş'te (H, ADR-036):** 2 Aralık'ta düzeltilmişti.
- **Hesap silme (I, ADR-037):** Edge Function `hesabi-sil`; şifreyle yeniden doğrulama; önce fotoğraflar, sonra kullanıcı. Bulunan hata: yakınına ilaç eklemiş aile üyesinin hesabı silinemiyordu (`created_by` boşalırken tetikleyici "sahip değiştirme" sanıyordu); düzeltildi, RLS testiyle doğrulandı.
- **Profil düzenleme ve saat dilimi (J, ADR-038).**
- **Dokümanlar:** UML 01a, 01b, 02a, 02c, 02e, 02f, 04b, 04c, 05, 06 ve 07 kodla eşitlendi; 3. parçanın «planlanan» etiketleri kaldırıldı (kalanlar 4–5. parça ve WhatsApp).
- **Testler:** Jest 955, Deno 15, RLS 58 (gerçek projeye karşı).
- **Sesli bildirim (M, ADR-039):** Ayarlar > Bildirimler > "Bildirim sesi" (Türkçe / English / Standart ses, varsayılan Türkçe). İlk ve ikinci hatırlatma "İlaç vakti" sesini çalıyor, "Tekrar almayın" standart sesi. Uygulama açıkken ilacın adı, dozu ve aç/tok bilgisi seçilen dilde okunuyor (expo-speech). Android için her sese ayrı kanal.
- **Yeni yerel paketler:** `expo-print`, `expo-sharing`, `expo-speech`; telefonda denemek için yeni geliştirme derlemesi gerekir.

### 6 Aralık: simülatör denemesinden çıkan düzeltmeler

- **Bulgu:** Simülatörde onaylanan çok erken doz sunucuya hiç gitmedi; doz kuyrukta kalmış, ardından hesap değiştirilince eşitleme durmuştu. Bu yüzden aile uyarısı, e-posta ve paneldeki etiket çıkmadı (veritabanı ve simülatördeki yerel depo okunarak kanıtlandı).
- **Düzeltme (TDD):** değişiklik kuyruğa girince 500 ms içinde tek eşitleme; çıkışta kuyruk en fazla 5 saniye gönderilmeye çalışılıyor, kalan varsa çıkış onayında sayısı yazıyor (ADR-022 eki).
- **Panel:** "Çok erken alındı" kırmızı ve rozetli, "Erken" ve "Geç" kahverengi; çok erken için kart yalnızca "Son uyarılar"da.
- **E-posta:** Resend hesabı musbulut04@gmail.com ile açıldı; alan adı doğrulanmadan yalnızca bu adrese e-posta gider.

### 6 Aralık: elle deneme ve iki ekleme

- **Elle deneme:** 3. parçanın tamamı simülatör (aile) ve gerçek telefon (sade, Release) ile denendi, hepsi başarılı: kaçırılan doz (ses, ikinci hatırlatma, kırmızı kart, "Son uyarılar", e-posta), çok erken (soru, "Geri al", kırmızı etiket, e-posta), atla, uygulama açıkken sesli okuma, PDF, profil.
- **"Dinle" düğmesi (ADR-039 eki):** Sade ana ekrandaki ilaç kartında, İlaç zamanı ekranında ve Bugün'deki her doz satırında; ad, doz, aç/tok ve saat seçilen bildirim dilinde okunuyor ("Standart ses"te Türkçe). Metnin tek kaynağı `doseSpeech`.
- **Atlanan doz aileye bilgi olarak (ADR-040):** "Son uyarılar"da gri kart, e-posta yok. Migration `20261206120000_skipped_alerts.sql`.
- **Testler:** Jest 993, Deno 16, RLS 58.

### 6 Aralık akşam: v0.6.1 düzeltmeleri

- **Açılış çökmesi** ("Cannot read property 'secondReminder' of undefined", `ReminderSettingsStore.ts:13`):
  - Kaynak: `src` altında döngü yok. dependency-cruiser, Metro'nun geliştirme ve Release paketlerinin bağımlılık grafikleri bunu gösteriyor.
  - Metro 15:12'den beri açıktı. 20:52:34'teki `git checkout main` diskte bir anlığına eski `main`'i (a2c8221) bıraktı. Orada `models/index.ts` `reminder-settings`'i dışa aktarmıyordu, `ReminderSettingsStore.ts` ise yoktu.
  - Metro bu ara durumu paketledi veya Fast Refresh ile uygulamaya gönderdi. Bu yüzden `@/models`'tan gelen sabit `undefined` kaldı.
  - Düzeltme: şemalar sabitleri ilk kullanımda okuyor (`z.lazy`, `.catch(() => …)`, ayar deposunda tembel şema). Sabitler tanım dosyalarından alınıyor. Eski verinin taşınması hata verirse uygulama çökmüyor.
  - `no-circular` kuralı toplama dosyası üzerinden kurulan döngüyü yakalıyor (geçici döngüyle denendi), değiştirilmedi.
- **Aile Paneli saat ilerleyince durumu güncellemiyordu:**
  - Durumlar yalnızca sunucudan okunduğunda hesaplanıyordu. Artık okuma (`snapshotOf`) ile hesap (`summarize`) ayrı; panel 30 saniyede bir son okunan veriden yeniden hesaplıyor.
  - İnternet yokken "Son güncelleme" saatini yazıyor. Okuma başarısız olursa son bilinen veri kalıyor.
  - Bugün ve Sade zaten 30 saniyede bir hesaplıyordu; bunu karakterizasyon testleri kilitliyor.
- **Testler:** Jest 1001, Deno 16.

### Kendi ses kaydını koyma (isteğe bağlı)

Sesler kalıcı olarak macOS `say` ile üretilmiş haliyle kalıyor (6 Aralık kararı, ADR-039). Bu adım isteğe bağlıdır; ticari yayında lisanslı ses ya da özgün kayıt gerekir. Kayıt değiştirilecekse aynı adla değiştir; biçim mono, 44,1 kHz, 16 bit PCM WAV ve 30 saniyeden kısa olmalı (`src/__tests__/notification-sounds.test.ts` denetler):

```bash
cd app
afconvert -f WAVE -d LEI16@44100 -c 1 ~/Desktop/kayit-tr.m4a assets/sounds/ilac_vakti_tr.wav
afconvert -f WAVE -d LEI16@44100 -c 1 ~/Desktop/kayit-en.m4a assets/sounds/medicine_time_en.wav
afinfo assets/sounds/ilac_vakti_tr.wav   # 1 ch, 44100 Hz, Int16 ve süre
npm run kontrol
npx expo prebuild -p ios --clean && npx expo run:ios   # ses dosyası uygulamaya gömülür
```

Telefonda iOS eski sesi önbellekte tutabilir; değişmezse uygulamayı silip yeniden kur.

## Önceki Tamamlananlar (2 Aralık)

### Rapor 7. bölüm (UML) ve ad düzeltmesi

- **UML (tamamlandı):** Rapor 7. bölüm için 19 diyagram `docs/uml/` altında (Mermaid kaynağı, SVG ve PNG): kullanım durumu, sınıf, sıra ve etkinlik diyagramları.
- **Ad biçimi (TDD):** Kullanıcı adı Türkçe kurallarla baş harfi büyük saklanıyor ve gösteriliyor ("ilker" → "İlker"). Saf `formatPersonName` (`utils/name.ts`); kayıtta `AuthService.signUp`, okurken profil ve bağlantı sınırlarında (`profile-records.ts`, `care-input.ts`) ve `greetingFor`'da kullanılıyor; eski kayıtlar da düzgün görünüyor. Önce kırmızı test commit'i, sonra düzeltme.
- **Dal:** `feature/rapor-uml` main'e birleştirildi, `v0.5.1` etiketi kondu, dal silindi.

## Önceki Gelişmeler (1 Aralık)

- **Hocaya gösterim:** Proje hocaya gösterildi; "planı bitirirsek tamam" onayı alındı. Yol haritasındaki plan (3., 4. ve 5. parça ile son düzlük) bitirme projesinin kapsamı olarak kabul edildi.

## Önceki Tamamlananlar (28 Kasım)

### 2. tur, 2. parça: telefonda ve simülatörde birlikte denendi

- **Test düzeni:** Telefonda Release derlemesiyle sade hesap, simülatörde aile hesabı.
- **Çalışanlar:** Kodla bağlanma, ailenin yakını için ilaç eklemesi, anlık eşitleme (Realtime), "Henüz telefona ulaşmadı" (telefon alınca kayboluyor), kırmızı kaçırılan doz kartı, telefonda onaylanan dozun panelde "Alındı" görünmesi.
- **Telefona kurulum:** `cd app && npx expo run:ios --device --configuration Release` (yerel paket veya `app.json` değiştiyse önce `npx expo prebuild -p ios --clean`, ardından Xcode'da imza takımı seçilir).
- **Dal:** `feature/tur2-aile` main'e birleştirildi, `v0.5-aile-paneli` etiketi kondu.

## Önceki Tamamlananlar (27 Kasım)

### 2. tur, 2. parça: bulut, eşleştirme ve aile paneli

Dal: `feature/tur2-aile` (28 Kasım'da main'e birleştirildi, `v0.5-aile-paneli`). Plan: `docs/tur2-parca2-plan.md`; kararlar ADR-021…026.

- **Veritabanı:** İlaç, doz, telefon durumu, davet kodu, aile bağlantısı ve rıza tabloları; RLS; fotoğraf kovası. Yardımcı fonksiyonlar `private` şemasında; RPC'ler yalnızca oturumlu kullanıcıya açık. Davet kodu deneme sınırı yalnızca başarısız denemeleri sayar.
- **Rıza (ADR-021):** Ayrı rıza ekranı; rıza yoksa uygulama yalnızca telefonda çalışır. Geri alma onaylı; telefondaki veri ve hatırlatmalar kalır.
- **Eşitleme (ADR-022):** Telefon önce yazar, kuyruk (`outbox`) gönderilir, değişiklikler imleçle alınır; Realtime, öne gelme, internetin dönmesi ve 15 dakikalık arka plan görevi tetikler. Bayat yazma fark edilir.
- **Eşleştirme (ADR-023):** Ailemi Bağla (6 haneli kod, paylaş), Kodla Bağlan (yakınlık seçimi), bağlantı kaldırma.
- **Aile Paneli (ADR-025):** Her yakın ayrı kart; bugünün dozları (mevcut doz kurallarıyla), "1 / 3 ilaç alındı", kaçırılan doz için kırmızı uyarı, "Henüz telefona ulaşmadı", yakın için ilaç ekleme ve yönetme (aynı sihirbaz, "<ad> için"). Aile telefonu yakının hatırlatmalarını kurmaz. Çevrimdışıyken değiştirme kapalı.
- **Fotoğraf (ADR-024):** 1080 piksel, JPEG %70; sunucuya yükleme, imzalı adres, önbellek.
- **Bildirim bütçesi (ADR-026):** 60 bildirim, en yakın önce; sığmazsa son bildirim "Uygulamayı açın" der. `reminders_until` sunucuya yazılır, 48 saatten az kalınca panelde uyarı.
- **Hesaba özel yerel veri (ADR-027):** Önce iki kullanıcıyla başarısız test, sonra düzeltme. İlaçlar, dozlar, kuyruk, eşitleme imleci ve rıza kullanıcıya özel anahtarlarda; çıkışta hatırlatmalar kaldırılıyor, eşitleme duruyor, veri silinmiyor. Oturum öncesi veri ilk giren kullanıcıya bir kez taşınıyor (schemaVersion 4).
- **Bağımlılıklar:** Expo paketleri SDK 58.1 ile uyumlu (`npx expo install --check` temiz). Yeni yerel paketler: `expo-network`, `expo-background-task`, `expo-task-manager`, `expo-image-manipulator` (yeniden derleme gerekir).
- **Release düzeltmesi:** Sunucu dışa aktarımı kapatıldı (`web.output: single`); Supabase istemcisi `window` olmayan ortamda depoya dokunmuyor.
- **Test:** 703 birim testi; RLS ve adaptör paketi gerçek projeye karşı 36 test (`npm run test:rls`, art arda çalıştırılabilir).

## Önceki Tamamlananlar (26 Kasım)

### Mimari iyileştirme turu

Dal: `feature/mimari` (`feature/kalite`'den açıldı; main'e birleştirilmedi). Ayrıntılar `docs/kalite-raporu.md` "Mimari iyileştirmeler" ve `docs/kararlar.md` ADR-020'de.

- **Repository:** `MedicationRepository`, `DoseLogRepository`; cihaz uygulamaları `services/local/` altında.
- **Saf alan katmanı:** Modeller ve iş kuralları React, Expo ve Supabase'i import edemiyor (dependency-cruiser `saf-alan-katmani`).
- **Supabase tipleri:** `npm run tipler` → `src/types/database.ts`.
- **zod:** Cihaz ve sunucu verisi şemalarla doğrulanıyor; formlar aynı şemaları kullanıyor.
- **Hata ekranı:** "Bir sorun oldu" ve "Tekrar dene"; `ILogger` arayüzü.
- **Erişilebilirlik:** a11y lint kuralları ve 48pt dokunma testi. KVKK bağlantısı kendi satırına taşındı.
- **Kararlar:** ADR biçimi. Bölge "AB – İrlanda (eu-west-1)" oldu. Sızdırılmış şifre denetimi bilinen sınırlılık olarak eklendi.
- **Commit standardı:** Conventional Commits, commitlint, `CHANGELOG.md` ve Dependabot.
- **TDD ile düzeltildi:** Gece yarısından sonra dünün alınabilen dozu Bugün ve Sade ekranında görünüyor. Kalite turunun açık bulgusu kapandı.
- **Test:** 495 → 530. Kapsam eşikleri değişmedi ve hepsi geçiyor.

### Kalite turu

Dal: `feature/kalite` (`feature/tur2-hesap`'tan açıldı; main'e birleştirilmedi). Yeni özellik yok. Ayrıntılar `docs/kalite-raporu.md` (Başlangıç ve Sonuç) ve `docs/kararlar.md` 19. kararda.

- **SOLID:** 11 ihlal giderildi.
  - `DoseService` üçe ayrıldı: `DoseCalculator`, `HistoryService`, `DoseService`.
  - Bildirim planı `ReminderPlanner`'a taşındı.
  - `AuthService` bölündü: `ProfileRepository`, `ProfileCache`, `auth-errors.ts` tablosu.
  - Saat, depo, bildirim ve Supabase constructor ile veriliyor.
- **Otomatik kurallar:** `npm run kontrol` artık şunları çalıştırıyor; CI aynısını çalıştırıyor.
  - tsc (`noUncheckedIndexedAccess`) ve sıkı ESLint (karmaşıklık ≤ 10);
  - katman kuralları (dependency-cruiser) ve kullanılmayan kod (knip);
  - kapsam eşikli testler.
  - Commit öncesi husky ve lint-staged çalışıyor.
- **Testler:** 303 → 495. Kancalar %0 → %100 satır. Sade, İlaç zamanı ve Ayarlar ekran testleri eklendi. Gece yarısı ve yaz saati (Europe/Berlin) testleri de var.
- **TDD ile düzeltilen hatalar:**
  - düzenlemede yeni saatlerin hatırlatması kurulmuyordu;
  - süresi dolan oturumda genel hata mesajı çıkıyordu;
  - bozuk kayıt anı Geçmiş'te geri gitmeyi engelliyordu.
- **Açık bulgu:** Gece yarısından sonra dünün 23:50 dozu ana ekranda görünmüyordu. Mimari turunda düzeltildi.

### 2. tur, 1. parça

2. tur, 1. parça: hesap, rol seçimi ve adla selamlama. Dal: `feature/tur2-hesap` (main'e birleştirilmedi). İlaç verisi bu parçada da cihazda kalıyor.

- **Supabase:** CLI kuruldu (`npm run supabase -- <komut>`, `app/` içinden), proje bağlandı. `profiles` tablosu (ad, rol), kayıtta profili oluşturan tetikleyici ve RLS kuralları `db push --remote` ile uygulandı (`supabase/migrations/`). Tetikleyici fonksiyonu `security definer` ve `set search_path = ''`.
- **Hesap katmanı:** `services/supabase.ts` (tek istemci, oturum AsyncStorage'da), `AuthService` (kayıt, giriş, çıkış, şifre sıfırlama, profil, rol değiştirme), `AuthError` ve Türkçe hata mesajları, `validation/auth-input.ts`, `context/auth.tsx` ve `useAuth`.
- **Ekranlar:** Rol seçimi (09), Kayıt ol (10), Giriş yap (11), Bildirim izni (12), Şifremi unuttum, KVKK aydınlatma metni (taslak), Ayarlar - Hesap (19) ve Çıkış onayı (20), Kullanım biçimi (rol değiştirme), Sade mod ana ekranı (13, 14, 15), Aile için geçici ekran.
- **Yönlendirme:** Oturum yoksa rol seçimi; varsa role göre Sade ana ekran, Bugün veya Aile ekranı (`utils/routes.ts`, `Stack.Protected`).
- **Adla selamlama:** "Günaydın / İyi günler / İyi akşamlar <ad>" (`greetingFor`, saf fonksiyon). Bugün ve Sade ana ekranda; ikisinde de sağ üstte Ayarlar dişlisi.
- **Test:** 303 test (46 yeni: AuthService sahte Supabase istemcisiyle, doğrulama, yönlendirme, selamlama, Sade modun gösterdiği doz).
- **Kararlar:** `kararlar.md` 17-18. kararlar.

## Önceki Tamamlananlar (25 Kasım)

- **1. tur main'de:** Simülatörde çalıştı ve hocaya sunuldu. `feature/arayuz-tur1` main'e birleştirildi, dal silindi, `v0.3-arayuz-tur1` etiketi kondu.
- **Hocanın yeni istekleri:**
  - Bugün ekranında kullanıcıyı adıyla selamlama ("Günaydın, Ayşe Hanım" gibi).
  - Ayarlar'da hesap bilgisi ve çıkış.
- **Onaylanan yeni yapı (`kararlar.md` 15. karar):** Üç rol: Sade mod (yaşlı), Standart mod ve Aile paneli. Sade modda ilaçları aile ekler. Hem Sade hem Standart mod kullanıcısı davet koduyla aileye bağlanabilir.

## Önceki Tamamlananlar (23 Kasım)

1. tur arayüz entegrasyonu. Önceki hâli `v0.2-tema` etiketinde.

- **Ekranlar:** Üç sekmeli alt menü, Bugün, İlaç zamanı ve başarı, 9 adımlı sihirbaz (ekleme ve düzenleme), İlaçlarım (düzenle, sil, "Bitmek üzere"), Geçmiş, Ayarlar görünümü. Görseller: `docs/ekranlar/tur1/`.
- **Veri:** On ilaç formu, yarım tablet, sıklık ve süre, aç/tok, stok sınırı. `schemaVersion` 2 göçü; eski kayıt simülatörde denendi, alanları korundu.
- **Hatırlatma:** Haftanın günleri, süre bitince susma, "10 dakika sonra hatırlat", uygulama öne gelince eşitleme.
- **Test:** 257 test, mantık katmanlarında %96 kapsam.
- **Kararlar:** `kararlar.md` 5. karar düzeltmesi ve 11-14. kararlar.

## Önceki Tamamlananlar (22 Kasım)

- **Arayüz tasarımı:** Google Stitch'te 14 ekranın 8'i tasarlandı. Tasarım sistemi, ekran listesi ve entegrasyon planı: `docs/arayuz-tasarimi.md`.
- **Kararlar:** `docs/kararlar.md` 3-9. kararlar (kim ilaç ekler, sihirbaz, on ilaç formu, sıklık ve süre, alt menü, tavsiye vermeme, logo).
- **Rapor:** Literatür taraması (#14) ve gereksinim analizi (#15) rapor dokümanında yazıldı, issue'lar kapatıldı.
- **İkon, açılış ekranı ve ana renk:** Uygulama ikonu ve açılış ekranı yeni logoyla değişti. Ana butonlar `#0F6E6E` zemin ve beyaz yazı (6:1). `#3FA89A` yalnızca vurgu rengi; üzerindeki yazı siyah (7,3:1), çünkü beyaz 2,9:1'de kalıyor. Renk çiftlerinin en az 4,5:1 olduğu testle denetleniyor. Android adaptive ikon kenar boşluklu `adaptive-icon.png` görselini kullanıyor. Kullanılmayan Expo şablon görselleri silindi.
- **`icon.png unsupported URL` uyarısı:** Dev client, kök `icon` alanından üretilen göreli `iconUrl`'i tam adres sanıyordu (Expo hatası, yalnızca geliştirme sürümünde). `app.json`'da kök `icon` yerine `ios.icon` ve `android.icon` kullanılarak giderildi; kök `icon` geri eklenmemeli.

## Önceki Tamamlananlar (16 Kasım)

- **Modüler yapıya geçiş (refactor):** Kod katmanlara ayrıldı: ekranlar, kancalar, durum, servis sınıfları, modeller, doğrulama, hata sınıfları ve saf fonksiyonlar. Uygulamanın görünümü ve davranışı değişmedi. Önceki hali `v0.1-sprint1` etiketinde. Simülatörde test edildi ve `refactor/moduler-yapi` dalı main'e birleştirildi.
- **OOP:** `MedicationService`, `DoseService`, `NotificationService`, `PhotoService` ve `IStorage` arayüzünü uygulayan `AsyncStorageService` yazıldı. Bağımlılıklar constructor ile veriliyor.
- **İlaç formu altyapısı:** Soyut `MedicationForm` ve `Tablet`, `Şurup`, `Damla`, `Krem` sınıfları. ALDIM butonu metni `form.confirmLabel()` ile geliyor. Arayüzde form seçimi henüz yok; tüm ilaçlar Tablet.
- **Savunmacı programlama:** Bozuk kayıtlı veri uygulamayı çökertmiyor; yedekleniyor ve ana ekranda Türkçe uyarı gösteriliyor. Kayıtlı veriye sürüm numarası ve göç yapısı eklendi. İlaç girdileri ayrı modülde doğrulanıyor. Stok negatife düşmüyor. Çöken ekran için "Yeniden dene" sayfası var.
- **Kod kalitesi:** ESLint, Prettier, Jest (131 test, mantık katmanlarında yaklaşık %92 kapsam), GitHub Actions CI ve `npm run kontrol` komutu.
- **İlaç silme ve güncelleme:** Servis tarafı yazıldı ve test edildi; ekranı henüz yok.
- **Dokümanlar:** `docs/moduler-yapi.md` (mimari, OOP ve sınıf diyagramları), `docs/kararlar.md` 2. karar.

## Bilinen Eksikler

- 1. tur simülatörde yalnızca görüntü olarak denendi. 6 Aralık'ta gerçek iPhone'da (Release) dokunma, bildirim (ses, ikinci hatırlatma) ve doz onayı denendi; kamera, titreşim ve Android hâlâ elle denenmedi.
- ~~Silinen ilacın dozları Geçmiş'te görünmez.~~ 2 Aralık'ta düzeltildi (ADR-036).
- iOS 64 bildirim sınırı: uzun ve çok saatli kürün son günleri ancak uygulama açılınca kurulur. Son bildirim "Uygulamayı açın" der; aile 48 saat kala uyarılır (ADR-026).
- #3 uçak modu testi yapılmadı. Issue açık ve panoda Yapılıyor sütununda.
- Kullanılmayan paketler henüz kaldırılmadı (`moduler-yapi.md` → Temizlenecek paketler).
- **Şifre sıfırlama yarım (bilinen kısıt, v1.0'da kalıyor):** Bağlantı e-postayla gidiyor ama yeni şifre Supabase'in varsayılan sayfasında belirleniyor. Uygulama içi "yeni şifre" ekranı gelecek çalışma.
- **Arka plan eşitlemesi simülatörde çalışmaz:** iOS simülatörü arka plan görevini çalıştırmaz; gerçek telefonda denenmeli.
- **Eski yerel fotoğraf dosyası:** Aile fotoğrafı değiştirince yaşlının telefonundaki eski dosya kullanılmaz ama silinmez.
- ~~"Hesabımı sil" "Yakında".~~ 5 Aralık'ta eklendi (Edge Function `hesabi-sil`, ADR-037).
- ~~Kaçırılan doz uyarısı yalnızca panel açıkken.~~ 5 Aralık'ta sunucu görevi eklendi (ADR-033, ADR-034).
- ~~Ad düzenleme ekranı yok.~~ 5 Aralık'ta Ayarlar > hesap kartındaki kalemle eklendi (`profil.tsx`, `AuthService.updateName`).
- ~~Sade modda yapılmayanlar: "Bu dozu atla" ve profil düzenleme.~~ 3. parçada eklendi.
- **Bir kez başarısız olan RLS testi (5 Aralık'ta araştırıldı, yeniden üretilemedi):** 2 Aralık'ta `rls-tests/adapters.test.ts` → "doz iki kez gönderilse de stok bir kez düşer" bir kez başarısız olmuştu; hata mesajı kaydedilmemişti. Araştırma: o tarihten sonraki kayıtlı 10 tam çalıştırmanın (normal sırayla) hiçbirinde düşmedi. Test kendi verisini kullanıyor (benzersiz ilaç kimliği, dosya başında kendi rızası); `record_dose` ve `undo_dose` stoğu `updated_at`'e dokunmadan değiştirdiği için "son yazan kazanır" tetikleyicisi bu güncellemeleri atlamıyor. Aynı araştırmada gerçek bir sıra bağımlılığı bulundu ve düzeltildi: yeni `account-deletion.test.ts`, A'nın rızasının olduğunu varsayıyordu; `adapters.test.ts` ve `rls.test.ts` sonda rızayı geri aldığı ve dosyaların sırası sabit olmadığı için takımın tamamında `consent_required` ile düştü (kayıttaki hata). Dosya artık rızayı kendisi verip geri alıyor. Doğrulanmamış açıklama: 2 Aralık'taki çalıştırma `skip_dose`/`undo_dose` migration'ı gönderildikten hemen sonra, bu RPC'leri ilk kez çağıran testti; sunucunun şema önbelleğinin henüz yenilenmemiş olması mümkün. Kanıt olmadığı için kesin sayılmadı. Not: `--randomize` bu takım için uygun değil; `rls.test.ts`'teki testler bilerek sıralı (önce eşleşme, sonra okuma), karıştırılınca 16 test düşer. Test yeniden düşerse mesaj `app/.test-logs/`'ta olacak.
- **Bildirim izni artık kendiliğinden sorulmuyor:** Kayıttan sonraki Bildirim İzni ekranında veya ana ekrandaki "İzin ver" düğmesiyle soruluyor. 1. turdan kalan, oturumu olmayan kullanıcı da önce hesap açacak.
- **Resend alan adı doğrulanmadı (bilinen kısıt, v1.0'da kalıyor):** Anahtar girildi (6 Aralık) ama alan adı doğrulanmadan Resend yalnızca hesabı açan adrese (musbulut04@gmail.com) gönderebilir; başka aile üyesine giden e-posta 403 ile düşer (ADR-034).
- **İngilizce okumada doz Türkçe:** Doz metni ("1 tablet") girildiği gibi okunur (ADR-039).
- **Sesli bildirim simülatörde sınırlı:** Simülatör bildirim sesini çalar ama sessiz mod düğmesi ve kilit ekranı davranışı gerçek telefonda denenmeli.
- **Yarım dağıtım penceresi 6 saat:** Sunucu görevi 6 saatten uzun durursa o süreden eski uyarılar e-postayla gitmez; panelde son 24 saat görünür (ADR-034).
- **Küçük arayüz kısıtları giderildi (v1.0.3):** "Zaten hesabım var · Giriş yap" bölünmesi de kaldırıldı; soru ayrı metin, eylem çerçeveli düğme (`AlternativeAction`). v1.0.2'de Kayıt'a geri düğmesi, Kullanım biçimi kaydından sonra Ayarlar'a dönüş ve form başlık satırı düzeltilmişti.
- **Maestro testleri CI'da yok:** Simülatör ve test hesapları gerektirdiği için elle çalıştırılır (`app/e2e/README.md`); en büyük yazı boyu yalnızca iOS simülatöründe denendi, Android'de denenmedi.

## Elle Test Listesi

1. Eski sürümdeki ilaçlarla aç: ilaçlar, stok ve geçmiş aynı mı?
2. Sihirbazla tablet (yarım), şurup ve belirli günlü/süreli birer ilaç ekle; fotoğraf çekince 2. adıma geçiyor mu?
3. Bildirim gelince dokun, onayla: stok yarım düşüyor mu, sıradaki ilaç doğru mu? _(6 Aralık, gerçek iPhone: bildirim geldi ve doz onaylandı; yarım stok ayrıca denenmedi.)_
4. "10 dakika sonra hatırlat"a bas, uygulamayı kapat; bildirim gelince doğru doz açılıyor mu? Onayladıktan sonra ikinci bildirim gelmemeli.
5. İlacın saatini değiştir: Geçmiş'teki önceki günler aynı kalmalı.
6. İlaç sil: onay soruyor ve bildirimi susuyor mu?
7. Telefonun yazı boyutunu büyüt, bütün ekranları gez; VoiceOver ile bir doz onayla.
8. #3 uçak modu ve uygulama kapalıyken bildirime dokunma.

9. **Hesap (2. tur, 1. parça):** Üç rolle birer kayıt; çıkış; yeniden giriş; yanlış şifre; internet kapalıyken giriş ("İnternet bağlantısı yok") ve internet kapalıyken uygulamayı açma (doğru ana ekran açılmalı).
10. **Sade mod:** Doz saati gelmeden, geçince ("Saati geçti") ve hepsi alınınca (14) ekranları; büyük onay düğmesi stoğu düşürüyor mu?
11. ~~**Aile (2. tur, 2. parça):** Telefon (sade) ve simülatör (aile) ile birlikte~~ 28 Kasım'da denendi. Kalan: gerçek telefonda arka plan eşitlemesi ve fotoğraf.
12. ~~**3. parça:** profil düzenleme; ikinci hatırlatma ve "Tekrar almayın"; atla ve "Geri al" (10 sn ve gün içinde); çok erken sorusu; aile "Son uyarılar" ve "Gördüm"; e-posta tercihi; PDF raporu (Son 30 gün, özel dönem); deneme hesabıyla "Hesabımı sil" (yanlış şifre, uçak modu, başarılı silme); bildirim sesi (Türkçe, English, Standart; "Tekrar almayın" standart ses; uygulama açıkken sesli okuma).~~ 6 Aralık'ta simülatör (aile) ve gerçek telefon (sade, Release) ile denendi; hepsi başarılı.

## Yarın Yapılacaklar

1. ~~**Rapor 7. bölüm (UML)**~~ 2 Aralık'ta tamamlandı.
2. ~~**3. parça**~~ 5 Aralık'ta kodda tamamlandı, 6 Aralık'ta elle denendi; `v0.6-tur3` etiketiyle main'e birleştirildi.
3. ~~**Resend anahtarı**~~ 6 Aralık'ta girildi; e-posta musbulut04@gmail.com'a geldi.
4. ~~**Sesli bildirim**~~ 5 Aralık'ta eklendi; `say` sesleri kalıcı. Kendi kaydını koymak isteğe bağlı (yukarıdaki komut).
5. ~~**Rapor verileri**~~ 24 Aralık'ta `docs/rapor-verileri.md` olarak hazırlandı.
6. **Sunum öncesi:** v1.0 paketiyle telefonda (Release, Sade) ve simülatörde (aile) kısa tekrar testi.

## Yol Haritası

**a. ~~Rapor 7. bölüm (UML).~~** Tamamlandı (2 Aralık, `docs/uml/`, 19 diyagram).

**b. ~~3. parça~~ (5 Aralık'ta kodda tamamlandı, `docs/tur3-plan.md`):**

- **Doz zamanlaması:** zamanında (±30 dk), erken (30 dk–2 saat), çok erken (2 saatten fazla), geç (30 dakikadan fazla).
  - Çok erken onayda kullanıcıya sorulur.
  - Onaydan sonra "Geri al".
  - Erken alınan dozun asıl saatinde "tekrar almayın" bildirimi.
  - Zamanlama aile panelinde ve PDF raporda gösterilir.
- **Kaçırılan doz için sunucu görevi:** uygulama kapalıyken de tespit.
- **Bildirim kanalları (Strategy):** e-posta ve panel uyarısı; aile hangi kanalı istediğini seçer.
- **E-posta:** kaçırılan doz, çok erken alınan doz ve 2 saatten fazla geç alınan doz için.
- **Doktor için PDF uyum raporu:** tarih aralığı, ilaç bazında uyum, kaçırılan, erken ve geç dozlar; telefonda üretilir, paylaş menüsüyle gönderilir; aile de üretebilir.
- **Hesap silme** (sunucu tarafında).
- **"Bu dozu atla".**
- **Profil düzenleme.**
- **Bildirim ayarları.**
- **Hata:** silinen ilacın dozları Geçmiş'te görünmüyor.

**c. ~~4. parça: kullanma talimatından kritik bilgiler ve sesli okuma.~~** Kod dondurmasıyla gelecek çalışmaya bırakıldı (24 Aralık, ADR-047). İlaç sesli okuması 3. parçada yapıldı (ADR-039).

- Dört bilgi: unutursam ne yapmalıyım, aç/tok, dikkat edilecekler, hemen doktora başvurulacak belirtiler.
- Yapay zekâ yalnızca talimattaki cümleyi olduğu gibi alıntılar; bulamazsa "bulunamadı" der. Kullanıcı onaylamadan kaydedilmez (ADR-028).
- Sesli okuma.

**d. 5. parça: Tahlillerim (yapay zekâsız).**

- Fotoğraf veya dosya yükleme; tarih, başlık, tür ve yer bilgisi.
- Yıl ve aya göre gruplu, küçük resimli görünüm; tam ekran açma, filtre, arama, paylaşma.
- Aile de görür ve yükler; aynı rıza ve RLS kuralları geçerli.
- Tahlil değerleri okunmaz ve yorumlanmaz (ADR-028).

**e. Son düzlük:** gerçek telefon testleri, kullanılabilirlik testi, Maestro, yük testi, sürüm dondurma.

**Kapsam dışı:** WhatsApp bildirimi (ADR-029, gelecek çalışma).
