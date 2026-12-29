# Değişiklik Günlüğü

Bu dosya [Keep a Changelog](https://keepachangelog.com/tr/1.1.0/) biçimini izler. Commit mesajları [Conventional Commits](https://www.conventionalcommits.org/tr/v1.0.0/) standardındadır (CLAUDE.md, "Commit standardı"). Her dal birleştirilmeden önce yaptığı değişiklikleri "Yayımlanmadı" başlığının altına ekler.

## [Yayımlanmadı]

- Hoş geldiniz ekranında içerik dikeyde ortalanır; uzun ekranlarda “Giriş yap” düğmesinin altı boş kalmaz. İçerik sığmadığında (küçük ekran, en büyük yazı) ekran eskisi gibi kaydırılır.

## [v1.0.4], 26 Aralık 2026

- Hoş geldiniz ekranı normal yazı boyunda kaydırmadan tek ekrana sığar (iPhone 18 Pro ve iPhone SE). Logo küçüldü ve başlığın yanına geçti, rol kartları sıkılaştı. Yazı boyları ve 48pt dokunma alanları değişmedi. Kısa ekranlarda (iPhone SE) tanıtım cümlesi gösterilmez. En büyük yazıda logo ve başlık alt alta durur, ekran kaydırılır.

## [v1.0.3], 26 Aralık 2026

- Hoş geldiniz, Hesap oluştur ve Giriş ekranlarında "Zaten hesabım var · Giriş yap" (ve "Hesabınız yok mu? · Hesap oluştur") tek satırlık bağlantısı kaldırıldı. Üstte ortalanmış kısa soru, altında tam genişlikte çerçeveli düğme var. En büyük yazıda satır artık ortadan bölünmüyor.

## [v1.0.2], 26 Aralık 2026

- Aile bildirim ayarında e-posta kapalı seçeneği: “Yalnızca panelde” yerine “Yalnızca aile panelinde”.
- Hesap oluştur ekranında geri düğmesi var; rol seçimine döner.
- Form başlıkları en büyük yazıda diğer ekran başlıkları gibi en çok 1,4 kat büyür.
- Kullanım biçimi kaydedilince ekran kapanır, Ayarlar'a dönülür ve “Kullanım biçimi kaydedildi: …” onayı 5 saniye görünür.
- Form ekranlarında (Giriş, Hesap oluştur, Şifremi unuttum, Profil, Tahlil ekle ve düzenle) geri düğmesi başlıkla aynı satırda, diğer ekranlardaki gibi.
- En büyük yazı boyunda yazı kutuları da en çok 1,6 kat büyür (v1.0.1'deki düzeltme telefonda doğrulandı).
- README, arayüz tasarımı (39 ekran), kalite raporu (RLS testleri) ve ilerleme belgesi güncellendi.

## [v1.0.1], 26 Aralık 2026

### Metin düzeni (`fix/metin-duzeni`, ADR-048)

- Başlık ve düğmeler cümle düzeninde: “Aydınlatma metni”, “KVKK aydınlatma metni”, Ayarlar'ın bölüm adları (“Sağlık verisi ve aile”, “Gizlilik”…), Bugün'deki “Akşam ve gece”.
- Türkçe tırnak: “Atlandı”, “Paylaş”, “Ailemi bağla”, tahlil silme onayındaki tahlil adı.
- Aynı şey aynı adla: Aile panelinde “Tahlilleri yönet”, yakının ilaçlarında “Doktor için rapor”, bağlanma ekranının başlığı “Yakınımı bağla”; bildirim ayarındaki “Yalnızca panelde”.
- Noktalama: başlıklardaki nokta kaldırıldı (“Hesap bilgileriniz alınamadı”, Sade'deki “… alındı olarak kaydedildi”); tam cümlelere nokta eklendi (“İnternet bağlantısı gerekiyor.”, tahlil başlığı ipucu). Son hatırlatma bildirimi: “… uygulamayı açın.”
- Bütün arayüz metinleri `docs/arayuz-metinleri.md` tablosunda; kural testle kilitli.

### Yerleşim

- Aile panelindeki kişi kartında “İlaçları yönet” ve “Tahlilleri yönet” her yazı boyunda alt alta; yan yana iken “Tahlilleri yönet” iki satıra bölünüyordu.
- Yazı kutularındaki yazı ve yer tutucu, telefonun en büyük yazı boyunda da en çok 1,6 kat büyür; giriş ve kayıt ekranında kutudan taşmıyor.

## [v1.0], 24 Aralık 2026

Kod dondurması: sunum sürümü. Proje adı "İlaç Takip ve Aile Bilgilendirme Sistemi".

### Sunum hazırlığı (`fix/sunum-hazirlik`, ADR-047)

- **Kaldırıldı:** İlaç kartındaki "İlaç bilgisi" düğmesi; basınca yalnızca "Yakında" diyordu. Yapay zekâ ile ilaç bilgisi gelecek çalışma.
- **Kaldırıldı:** Aydınlatma Metni'ndeki "Taslak" etiketi.
- **Eklendi:** Ayarlar > "Yazı boyutu" basılınca yazının telefon ayarlarından değiştirildiğini ve uygulamanın 1,6 kata kadar uyduğunu anlatan pencere açılıyor.
- **Eklendi:** Ayarlar > "Uygulama hakkında" basılınca sürüm, proje adı ve geliştirici yazan pencere açılıyor.

### Elle test düzeltmeleri (10 Aralık)

- **Düzeltildi:** İnternet geri gelince uygulama artık bunu fark ediyor: kuyruktaki kayıtlar gönderiliyor ("Gönderilmedi" kalkıyor), Aile Paneli'ndeki "İnternet bağlantısı yok" uyarısı kalkıyor, düğmeler açılıyor ve panel verisi yeniden okunuyor. Uygulama öne gelince bağlantı yeniden denetleniyor.
- **Düzeltildi:** Aile, yakınının eklediği tahlili silerken onayda yine "Bu tahlili <ad> ekledi. Silinsin mi?" yazıyor; yakının adı tahlil detayına ve ilaç düzenlemeye geçince kaybolmuyor.
- **Düzeltildi:** Aile, internet yokken tahlil detayında ve düzenleme ekranında en üstte "İnternet bağlantısı gerekiyor" uyarısını görüyor; düzenlemede "Kaydet" kapalı. İnternet gelince uyarı kalkıyor.
- **Düzeltildi:** Sade modda "Hatırlatma istemiyorum" onayı artık ekranın ortasında büyük bir pencerede açılıyor; listenin altında kalıp görünmez olmuyor.
- **Düzeltildi:** Kelimeler artık ortadan bölünmüyor. Aile Paneli'nde "İlaç ekle" tam genişlikte, "İlaçları yönet" ve "Tahliller" altında yan yana duruyor. Doz satırında ilaç adı ve zamanlama tam genişlikte. Yazı büyükse düğmeler, doz ve ilaç kartları alt alta, Tahlillerim tek sütun oluyor. Sade'de Tahlillerim her zaman tek sütun. Telefonun yazı boyu ayarı uygulamadaki yazıyı en fazla 1,6 kat büyütüyor (ADR-046).

### Bildirim tercihleri (ADR-045)

- **Değişti:** Ayarlar > Bildirimler'de tek soru: "İlaç vaktinde nasıl uyarılmak istersiniz?" (Sesli uyarı, Normal bildirim sesi, Sessiz, Hatırlatma istemiyorum); sesli ve normal seste "Dinle". Türkçe/English yalnızca Sesli uyarıda. Önceki seçiminiz korunur.
- **Eklendi:** "Uygulama açıkken sesli okuma" ve "30 dk sonra ikinci hatırlatma" anahtarları.
- **Eklendi:** İlaç eklerken ve düzenlerken "Bu ilaç için: Genel ayar / Sessiz / Hatırlatma yok"; aile de yakınının ilacında seçebilir.
- **Eklendi:** "Hatırlatma istemiyorum" seçilince onay; Sade modda büyük ve belirgin.
- **Eklendi:** Aile Paneli'nde yakının kapattığı hatırlatmalar için hastanın adıyla uyarı.

### 5. parça: Tahlillerim (`feature/tur5-tahliller`)

- **Eklendi:** Tahlil sonuçlarının fotoğrafları telefonda saklanıyor (yıl ve aya göre gruplu). Standart modda dördüncü sekme "Tahlillerim"; yıl, tür ve başlığa göre süzme var. Sade modda ana ekranın en altındaki "Tahlillerim" düğmesiyle açılıyor; yalnızca fotoğraf çekilip ekleniyor.
- **Eklendi:** Tahlil detayı: sayfaları sıralama ve kaldırma, sayfa ekleme, bilgileri düzenleme, silme (onaylı). Sayfaya dokununca tam ekranda yakınlaştırılarak okunuyor.
- **Eklendi:** Standart modda "Dosya yükle (PDF)": PDF ve resim dosyaları sayfa olarak eklenebiliyor. PDF, telefonun kendi görüntüleyicisinde açılıyor (iOS'ta QuickLook, Android'de PDF okuyucu).
- **Eklendi:** "Paylaş": tek dosyalı tahlil olduğu gibi, birden çok fotoğraflı tahlil başlık ve tarihle tek PDF olarak paylaşılıyor; tam ekranda "Bu sayfayı paylaş".
- **Eklendi:** Sağlık verisi rızası varsa tahliller sunucuya da gönderiliyor (internetsiz eklenen tahlil kuyrukta bekliyor; rıza sonradan verilirse telefondaki tahliller bir kez gönderiliyor). Ailenin eklediği tahlil hastanın telefonuna iniyor; sayfalar gerektiğinde sunucudan açılıyor. Tahlil silinince veya yükleme yarıda kalınca sunucudaki dosyalar da siliniyor. Henüz gönderilmemiş tahlilin kartında "Gönderilmedi" yazıyor; çıkıştaki "gönderilmemiş kayıt" sayısına tahliller de giriyor.
- **Eklendi:** Aile Paneli'nde her yakının kartında "Tahliller" düğmesi: aile üyesi yakınının tahlillerini görür, yakını için tahlil ekler. Ekleme ve değiştirme internet ister. Eklenen dosya yüklenince aile telefonundaki kopyası silinir; açılan sayfalar geçici olarak indirilir ve açılışta (24 saatten eskiler), çıkışta ve hesap değişiminde silinir (ADR-043).
- **Eklendi:** Sağlık verisi rızası geri alınınca sunucudaki tahliller ve dosyaları da siliniyor; dosyalar silinemezse hiçbir şey silinmiyor ve yeniden denenebiliyor. Rıza yeniden verilince telefondaki tahlil dosyaları baştan yükleniyor. Hesap silinince tahlil dosyaları sunucudan ve telefondan da siliniyor.
- **Not:** Uygulama tahlil değerlerini okumaz ve yorumlamaz (ADR-028).
- **Bilinen kısıt:** Silinen bir tahlil sayfası, daha önce açıldıysa en fazla 1 saat daha aynı adresten açılabilir (sunucu önbelleği; ADR-041).

- **Değişti:** Bir tahlilin birden çok türü olabiliyor (örneğin kan + idrar); tür düğmeleri çoklu seçimli. Tür süzgecinde tahlil, türlerinin her birinde çıkıyor; kartta "Kan, İdrar" yazıyor. Eski kayıtlar tek türlü olarak korunuyor.
- **Değişti:** Aile üyesi yakınının bütün tahlillerini (yakının kendi eklediği dahil) internet varken düzenleyip silebiliyor. Başkasının eklediği tahlili silerken "Bu tahlili Fatma Bulut ekledi. Silinsin mi?" diye soruluyor.
- **Değişti:** Tahlil tarihi artık tek alana rakamla yazılıyor; noktalar kendiliğinden ekleniyor (07.12.2026), varsayılan bugün, yanında "Bugün" düğmesi. Gün/ay düğmeleri kaldırıldı. Eksik, takvimde olmayan veya gelecekteki tarihte anlaşılır uyarı çıkıyor. Sade modda da aynı alan, büyük yazıyla.
- **Değişti:** Bütün tahlil ekle/düzenle ekranları (Standart, Sade, aile) aynı formu kullanıyor. Sade'de tahlil düzenleme de büyük yazılı ve yalnızca tarihli; aile ekranlarında da çoklu tür ve rakamla yazılan tarih var.
- **Değişti:** Doktor raporunda özel dönemin başlangıç ve bitiş tarihi de rakamla yazılıyor ("Bugün" düğmesiyle); "± 1 gün / ± 1 ay" düğmeleri kaldırıldı.
- **Düzeltildi:** Tahlillerim'de "kan" yazınca türü Kan olan tahliller bulunmuyordu. Arama artık başlıkta, türün adında ("Kan tahlili") ve notta, kelime içinde de yapılıyor.
- **Düzeltildi:** Aile üyesinin sildiği tahlil, hastanın telefonu açıkken görünmeye devam ediyordu (ters yönde de aile listesi yenilenmiyordu). Tahlil değişiklikleri artık canlı geliyor; silinen tahlil karşı telefondan da kalkıyor, hastanın telefonundaki dosyaları siliniyor.
- **Düzeltildi:** Sağlık verisi rızası geri alınıp yeniden verilince ilaç fotoğrafları sunucuya yeniden gönderilmiyordu; aile panelinde fotoğraf görünmüyordu. Artık telefondaki fotoğraf yeniden yükleniyor.

### Açılış düzeltmesi (`fix/ayar-yukleme`, v0.6.1)

- **Düzeltildi:** Uygulama bazı durumlarda açılışta "Cannot read property 'secondReminder' of undefined" ile çöküyordu. Ayar deposu ve ortak doğrulama şemaları sabitleri artık modül yüklenirken değil ilk kullanımda okuyor; bozuk stok eşiği her zaman doğru varsayılana (5) dönüyor.
- **Düzeltildi:** Oturum öncesi verinin hesaba taşınması başarısız olursa uygulama artık hata vermiyor; hata kaydediliyor, veri yerinde kalıyor ve sonraki erişimde yeniden deneniyor.
- **Düzeltildi:** Aile Paneli açık kalırken saati geçen doz "Bekliyor" görünmeye devam ediyordu. Durumlar artık 30 saniyede bir son okunan veriden yeniden hesaplanıyor; internet yokken de "Kaçırıldı" görünüyor ve uyarıda "Son güncelleme: 21:30" yazıyor. Okuma başarısız olursa kart son bilinen veriyi göstermeye devam ediyor.

### 3. parça (`feature/tur3`)

- **Eklendi:** Hasta bir dozu atlayınca Aile Paneli'ndeki "Son uyarılar"da gri bilgi kartı çıkıyor ("Murat 19:00 Şeker ilacı dozunu atladı."); "Gördüm" ile kapanır, e-posta gitmez.
- **Eklendi:** "Dinle" düğmesi (Sade ana ekran, İlaç zamanı, Bugün): ilacın adı, dozu, aç/tok bilgisi ve saati seçilen bildirim dilinde okunur; "Standart ses" seçiliyse Türkçe. Bildirim geldiğinde yapılan okuma da artık saati söylüyor.
- **Düzeltildi:** Doz onayı, atlama, geri alma ve ilaç değişiklikleri artık hemen (yarım saniye içinde) sunucuya gönderiliyor; önce uygulama öne gelene kadar bekliyordu.
- **Düzeltildi:** Çıkışta gönderilmeyi bekleyen kayıtlar birkaç saniye içinde gönderiliyor; gönderilemeyen varsa çıkış onayında sayısı yazıyor, kayıt silinmiyor.
- **Değişti:** Aile Paneli'nde "Çok erken alındı" kırmızı ve "Çok erken" rozetiyle, "Erken alındı" ve "Geç alındı" kahverengiyle yazılıyor.
- **Eklendi:** Ayarlar > Bildirimler > "Bildirim sesi": hatırlatmalar "İlaç vakti" (Türkçe) veya "Medicine time" (English) der; Standart ses de seçilebilir. Uygulama açıkken ilacın adı, dozu ve aç/tok bilgisi sesli okunur. "Tekrar almayın" bildirimi her zaman standart sesi çalar.
- **Eklendi:** Ayarlar > "Hesabımı sil": şifreyle onaylanan kalıcı hesap silme; sunucudaki bütün veri, fotoğraflar ve telefondaki kullanıcı verisi silinir.
- **Eklendi:** Doktor için PDF uyum raporu (Ayarlar > "Doktor için rapor"; aile için yakının sayfasında "Rapor oluştur"): son 7 gün, 30 gün, 3 ay veya özel dönem; alınan, kaçırılan ve atlanan sayıları ayrı ayrı.
- **Eklendi:** Aile Paneli'nde "Son uyarılar": kaçırılan, çok erken ve 2 saatten fazla geç alınan dozlar; "Gördüm" ile kapanır.
- **Eklendi:** Aile için Ayarlar > Bildirimler > "E-posta ile haber ver" (varsayılan açık).
- **Eklendi:** Sunucu görevi: kaçırılan, çok erken ve 2 saatten fazla geç alınan dozlar uygulama kapalıyken de her 5 dakikada bulunur ve aile için kaydedilir (bildirim kanalları sonraki adımda).
- **Eklendi:** Profil düzenleme: Ayarlar'daki hesap kartında kaleme dokunup ad değiştirilebilir.
- **Eklendi:** Telefonun saat dilimi girişte ve her açılışta profile yazılır (kaçırılan doz uyarısı için).
- **Eklendi:** İkinci hatırlatma: doz 30 dakika içinde onaylanmazsa bir kez daha bildirim gelir. Ayarlar > Bildirimler'den kapatılabilir (varsayılan açık).
- **Eklendi:** Doz saatinden önce alınan ilaç için o saatte "Tekrar almayın" bildirimi; o günün normal hatırlatması çalmaz.
- **Eklendi:** "Bu dozu atla" (İlaç zamanı ve Sade ekranı, onay penceresiyle). Atlanan doz Geçmiş'te ve Aile Paneli'nde "Atlandı" görünür, stok değişmez; uyum yüzdesi alınan / (alınan + kaçırılan + atlanan).
- **Eklendi:** "Geri al": onaydan sonra 10 saniye büyük düğme, sonra gün içinde onay penceresiyle. Doz yeniden bekleyen olur, stok (sunucuda da) geri eklenir.
- **Eklendi:** Doz saatinden 2 saatten önce "Aldım"a basılınca "Bu dozun saati 20:00. Şimdi almak istediğinize emin misiniz?" sorusu.
- **Eklendi:** Alınan dozun zamanlaması Geçmiş'te, Bugün'de ve Aile Paneli'nde yazıyor: "Erken alındı · 1 saat 10 dakika önce", "Çok erken alındı · 3 saat önce", "Geç alındı · 45 dakika sonra". Doz saatinden 30 dakika önce ve sonrası zamanında sayılır; zamanında alınan dozda ek yazı yok.
- **Düzeltildi:** Silinen ilacın dozları Geçmiş'te görünmüyordu. Silinen ilaç artık telefonda arşive taşınıyor; Geçmiş'te silinmeden önceki alınan ve kaçırılan dozları "(silindi)" notuyla gösteriliyor. Arşivden önce silinmiş ilaçların alınan dozları "Silinmiş ilaç" adıyla görünüyor.

### Ad biçimi (`feature/rapor-uml`)

- **Düzeltildi:** Kullanıcı adı küçük harfle yazılınca selamlamada, Ayarlar'da, Aile Paneli'nde ve "<ad> için" başlıklarında küçük görünüyordu. Ad artık kayıtta Türkçe kurallarla baş harfi büyük saklanıyor ("ilker" → "İlker"); eski kayıtlar da okunurken aynı biçimde gösteriliyor.

### 2. tur, 2. parça: aile paneli (`feature/tur2-aile`)

- **Eklendi:** Aile Paneli. Her bağlı yakın ayrı kartta; bugünün dozları (Alındı, Kaçırıldı, Bekliyor) ve "Bugün 1 / 3 ilaç alındı". Kaçırılan doz için kırmızı uyarı kartı (panel açıldığında hesaplanır).
- **Eklendi:** Aile üyesi yakını için ilaç ekleyip düzenleyebiliyor; aynı sihirbaz, başlıkta "<ad> için". Yakının telefonu henüz almadıysa ilaçta "Henüz telefona ulaşmadı" yazıyor.
- **Eklendi:** İnternet yokken aile tarafında ekleme, düzenleme ve silme kapalı; "İnternet bağlantısı gerekiyor" yazıyor.
- **Eklendi:** Sağlık verisi rızası ekranı; rıza verilirse ilaçlar hesapta saklanıyor ve aileyle eşitleniyor. Rıza Ayarlar'dan geri alınabiliyor.
- **Eklendi:** Ailemi Bağla (6 haneli davet kodu) ve Kodla Bağlan.
- **Eklendi:** İlaç fotoğrafı küçültülüp hesaba yükleniyor; aile eklediği fotoğraf yaşlının telefonunda da görünüyor.
- **Değişti:** Uzun kürlerde en yakın 60 hatırlatma kuruluyor; sonuncusu "Uygulamayı açın" diyor. Hatırlatmalar 48 saat içinde bitecekse Aile Paneli uyarıyor.
- **Değişti:** Expo paketleri SDK 58.1 ile uyumlu sürümlere yükseltildi.
- **Düzeltildi:** Release iOS derlemesi "Exporting server" adımında `window is not defined` ile çöküyordu. Web/sunucu dışa aktarımı kapatıldı (`web.output: single`, `platforms: ios, android`); Supabase istemcisi `window` olmayan ortamda oturumu depodan okumuyor.
- **Düzeltildi:** Aynı telefonda başka hesapla girilince önceki kullanıcının ilaçları, doz geçmişi ve hatırlatmaları görünüyor ve çalıyordu. Yerel veri artık hesaba özel; çıkışta hatırlatmalar kaldırılıyor, aynı kişi geri gelince ilaçları ve hatırlatmaları dönüyor.

### Mimari iyileştirmeler (`feature/mimari`)

- **Değişti:** Depolama `MedicationRepository` ve `DoseLogRepository` arayüzlerinin arkasına alındı (`LocalMedicationRepository`, `LocalDoseLogRepository`).
- **Değişti:** Cihazdan ve sunucudan okunan veri zod şemalarıyla doğrulanıyor.
- **Eklendi:**
  - `npm run tipler` komutu Supabase tiplerini üretiyor.
  - Saf alan katmanı için katman kuralı.
  - `ILogger` arayüzü.
  - Erişilebilirlik lint kuralları.
  - commitlint, Dependabot ve bu dosya.
- **Düzeltildi:** Gece yarısından sonra dünün henüz alınabilen dozu (ör. 23:50 dozu 00:10'da) Bugün ve Sade ana ekranında görünüyor ve onaylanabiliyor.
- **Değişti (görünüm):**
  - KVKK aydınlatma metni bağlantısı onay cümlesinin altında, kendi satırında.
  - Hata ekranı "Bir sorun oldu" ve "Tekrar dene" diyor.
  - Bugün ekranında dünden kalan dozun saatinin önünde "Dün" yazıyor.
- **Belgeler:**
  - Kararlar ADR biçimine çevrildi.
  - Sunucu bölgesi "AB – İrlanda (eu-west-1)" olarak düzeltildi.
  - Sızdırılmış şifre denetimi bilinen sınırlılık olarak eklendi.

### Kalite turu (`feature/kalite`), 26 Kasım 2026

- **Değişti:** SOLID düzenlemesi.
  - `DoseService` üçe ayrıldı: `DoseCalculator`, `HistoryService`, `DoseService`.
  - `ReminderPlanner` ayrıldı.
  - `AuthService`'ten `ProfileRepository`, `ProfileCache` ve hata tablosu ayrıldı.
  - Bağımlılıklar constructor ile veriliyor.
- **Eklendi:**
  - `npm run kontrol` kalite kapıları: tsc, ESLint, dependency-cruiser, knip ve kapsam eşikleri.
  - husky ve lint-staged.
  - 192 yeni test.
- **Düzeltildi:**
  - Düzenlemede eski hatırlatma silinemeyince yeni saatlerin hatırlatması kurulmuyordu.
  - Süresi dolan oturumda genel hata mesajı çıkıyordu.
  - Bozuk kayıt anı Geçmiş'te geri gitmeyi engelliyordu.

### 2. tur, 1. parça (`feature/tur2-hesap`), 26 Kasım 2026

- **Eklendi:**
  - Supabase hesabı: kayıt, giriş, çıkış, şifre sıfırlama.
  - Üç rol (sade, standart, aile) ve role göre ana ekran.
  - Sade mod ana ekranı.
  - KVKK aydınlatma metni (taslak).

## [v0.3-arayuz-tur1], 25 Kasım 2026

- **Eklendi:**
  - 9 adımlı ilaç ekleme sihirbazı.
  - On ilaç formu ve yarım tablet.
  - Kullanım sıklığı ve süresi.
  - Geçmiş ekranı.
  - 10 dakika erteleme.
  - Veri modeli v2 ve göçü.

## [v0.2-tema], 22 Kasım 2026

- **Eklendi:** Yüksek kontrastlı tema, uygulama ikonu ve açılış ekranı.
- **Değişti:** Kod katmanlı ve OOP yapıya geçirildi (kararlar.md, 2. karar).

## [v0.1-sprint1], 3 Kasım 2026

- **Eklendi:**
  - İlaç ekleme (fotoğraflı).
  - Yerel bildirimle hatırlatma.
  - "Aldım" onayı ve stok takibi.
