# 5. Parça Planı: Tahlillerim

**Tarih:** 6 Aralık 2026 · **Dal:** `feature/tur5-tahliller` (main'den) · **Durum:** Onaylandı (6 Aralık 2026)

Bu plan yol haritasının d maddesidir (`docs/ilerleme.md`). Bütün işler TDD ile yapılır (önce kırmızı test). İş mantığı `services/` altındaki sınıflarda olur, ekranlar ince kalır. Bağlantılar yalnızca `services/index.ts`'de kurulur.

## 0. Temel ilkeler

- **ADR-028: tahlil değerleri asla okunmaz ve yorumlanmaz.**
  - Yapay zekâ, OCR ve metin çıkarma yoktur. Dosya içeriğine bakan hiçbir kod yazılmaz; yalnızca boyutu ve türü (JPEG/PDF) denetlenir.
  - Modelde değer, birim veya "normal aralık" alanı yoktur. Başlık, tür ve yer bilgisini kullanıcı kendisi yazar.
  - Liste ekranının altında sabit bir not durur: "Uygulama tahlil sonuçlarınızı okumaz ve yorumlamaz. Sonuçlarınızı doktorunuzla değerlendirin."
- **Rıza yoksa her şey telefonda kalır (ADR-021).** Tahlillerim rızasız da tam çalışır. Rıza yalnızca sunucuya yüklemeyi ve aileyle paylaşmayı açar.
- **Telefon önce yazar (ADR-022).** Hasta tarafında kayıt önce telefona yazılır, dosya yüklemesi kuyrukla sunucuya gider. Aile tarafı, ilaçta olduğu gibi internet ister (ADR-025).
- **Mevcut yapı yeniden kullanılır.** Kullanıcıya özel anahtarlar (`UserScopedStore`), `Outbox`, `SyncService`, fotoğraf küçültme (`utils/photo.ts`), imzalı adres önbelleği (`PhotoUrls`), `expo-sharing` ve `expo-print` zaten var.
- **Yeni ADR'ler:** ADR-041 (Tahlillerim: veri, erişim, çevrimdışı) ve ADR-042 (dosya boyutu, kota ve görüntüleme).

---

## 1. Özellik

### 1.1 Tahlil kaydı

| Alan     | Zorunlu | Kural                                                                                                                                                  |
| -------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tarih    | Evet    | `YYYY-MM-DD`; gelecek tarih olamaz. Varsayılan bugündür.                                                                                               |
| Başlık   | Evet    | 1–80 karakter. Boş bırakılırsa türden önerilir ("Kan tahlili"); öneri değiştirilebilir. Önerinin amacı, Sade kullanıcının yazmak zorunda kalmamasıdır. |
| Tür      | Evet    | `kan`, `idrar`, `goruntuleme`, `diger`. Varsayılan `diger`.                                                                                            |
| Yer      | Hayır   | En fazla 80 karakter ("Ankara Şehir Hastanesi").                                                                                                       |
| Not      | Hayır   | En fazla 500 karakter. Kişisel hatırlatma içindir ("Dr. Aydın'a gösterilecek"); uygulama bu notu yorumlamaz.                                           |
| Dosyalar | En az 1 | Fotoğraf (JPEG) veya PDF.                                                                                                                              |

Yeni dosyalar şunlardır:

- `models/lab-result.ts`: `LabResult`, `LabFile` ve `LabKind` tipleri ile tür etiketleri.
- `validation/lab-result-input.ts`: form ve kayıt için tek bir zod şeması (ADR-020).
- `validation/stored-records.ts`'e tahlil kayıtları eklenir: bozuk alan `.catch` ile güvenli değere düşer, kullanılamayan kayıt atlanıp `logger.warn` ile kaydedilir.

### 1.2 Dosya ekleme yolları

- **Fotoğraf çek:** `expo-image-picker` kamerası.
- **Galeriden seç:** `expo-image-picker`, birden çok seçime izin verilir.
- **Dosya yükle (PDF):** SDK 58 `expo-file-system` içindeki `File.pickFileAsync({ multipleFiles: true, mimeTypes })`; yeni paket yok. `application/pdf` ve `image/*` kabul edilir. Seçilen dosya uygulamanın kalıcı klasörüne kopyalanır.
- Galeriden gelen HEIC ve PNG gibi biçimler, küçültme sırasında JPEG'e çevrilir.

### 1.3 Bir tahlile birden fazla dosya: öneri **evet, en fazla 10 dosya**

Gerekçe: Kan tahlili çoğu zaman 2–4 sayfadır. Sayfalar ayrı tahliller olarak kaydedilirse ızgarada aynı tarihli, aynı adlı kartlar yığılır ve yaşlı kullanıcı hangisinin hangisi olduğunu karıştırır.

- Her dosyanın bir sırası (`order`) vardır. Kartın küçük resmi ilk dosyadır. Kartta "3 sayfa" yazar.
- Detay ekranında sayfa eklenebilir, silinebilir ve sırası değiştirilebilir. Sıra değiştirmek için 56pt'lik "Yukarı/Aşağı" düğmeleri kullanılır, sürükle-bırak yoktur.
- Son dosya silinemez. Kullanıcı bunun yerine tahlilin tamamını siler.

---

## 2. Görünüm

### 2.1 Liste (Finder tarzı ızgara)

- **Gruplama:** önce yıl, sonra ay, ikisi de yeniden eskiye ("2026" › "Aralık", "Kasım"). Gruplama tahlil tarihine (`takenOn`) göre yapılır, yükleme tarihine göre değil.
- **Izgara:** 2 sütun. Küçük resim en az 150pt kare olur; altında başlık (18pt, tam görünür, kesilmez), tarih ve tür (16pt). Kartın tamamı tek dokunma alanıdır.
  - Neden 3 sütun değil: telefon genişliğinde 3 sütunda kart yaklaşık 110pt olur ve 18pt başlık sığmaz.
- **PDF küçük resmi:** Telefonda PDF'in ilk sayfasından resim üretmek ek yerel modül ister. Bu yüzden PDF kartında belge ikonu, "PDF" etiketi ve sayfa sayısı yerine dosya adı gösterilir. Tahlilde fotoğraf da varsa küçük resim olarak o kullanılır.
- **Filtre:** iki satırlık seçenek çipleri, her biri en az 48pt:
  - Yıl: "Tümü", "2026", "2025" … (yalnızca kaydı olan yıllar);
  - Tür: "Tümü", "Kan", "İdrar", "Görüntüleme", "Diğer".
- **Arama:** Başlıkta arar, Türkçe büyük/küçük harf kuralına uyar ("İDRAR" = "idrar"). Aksanı da yok sayar ("goruntuleme" yazılınca "Görüntüleme" bulunur).
- **Boş durum:** "Henüz tahlil eklemediniz", altında büyük "Tahlil ekle" düğmesi.
- Gruplama, filtre ve arama saf fonksiyonlardır (`utils/lab-library.ts`): `groupByYearMonth`, `filterLabs`, `yearsOf`, `matchesQuery`.

### 2.2 Detay ve tam ekran

- **Detay ekranı:** başlık, tarih, tür, yer ve not; sayfaların büyük küçük resimleri; "Düzenle", "Paylaş" ve "Sil" düğmeleri.
- **Fotoğraf tam ekran:** iki parmakla yakınlaştırma ve kaydırma, çift dokunmayla 2 kat yakınlaştırma. Bunlar zaten projede olan `react-native-gesture-handler` ve `reanimated` ile yapılır, yeni paket gerekmez. Sayfalar arasında yatay kaydırılır, ayrıca 56pt "Önceki/Sonraki" düğmeleri ve "2 / 3" yazısı vardır. "Kapat" düğmesi her zaman görünür.
- **PDF:** telefonun kendi görüntüleyicisinde açılır: SDK 58 `expo-file-system` içindeki `File.preview()` (iOS'ta QuickLook, Android'de PDF okuyucu uygulaması). Yeni paket yok.
  - `File.preview` bir arayüzün (`FileViewer`, `services/ports.ts`) arkasındadır; tek adaptör `SystemFileViewer`'dır. İleride çalışmazsa yalnızca bu adaptör değişir (ör. WebView'e dönülür), ekranlar ve kancalar değişmez.
  - Sunucudaki PDF önce önbelleğe indirilir, sonra açılır (yerel dosya gerekir).
- **Silme:** onay penceresi açılır: "Bu tahlil ve 3 sayfası silinsin mi? Bu işlem geri alınamaz." Kırmızı "Sil" ile aynı boyda "Vazgeç" düğmesi bulunur.

### 2.3 Paylaşma

- Tek dosyalı tahlilde dosyanın kendisi paylaşılır (`expo-sharing`).
- Birden çok fotoğraf sayfası varsa `expo-print` ile tek bir PDF'e birleştirilir ve o PDF paylaşılır. PDF'in başında başlık ve tarih yazar; değer yazmaz. Doktora tek dosya gitmesi yaşlı için en kolayıdır.
- İçinde PDF de olan çok dosyalı tahlilde tam ekran görüntüleyicide "Bu sayfayı paylaş" kullanılır.
- Sunucudaki bir dosya paylaşılmadan önce önbelleğe indirilir. İnternet yoksa ve dosya telefonda değilse "İnternet bağlantısı gerekiyor" yazar.

---

## 3. Erişim

### 3.1 Roller

| Rol      | Görür                               | Ekler            | Düzenler / siler                                                                          |
| -------- | ----------------------------------- | ---------------- | ----------------------------------------------------------------------------------------- |
| Standart | Kendi tahlilleri                    | Evet             | Hepsini                                                                                   |
| Sade     | Kendi tahlilleri                    | Evet (sade akış) | Hepsini                                                                                   |
| Aile     | Bağlı olduğu her yakının tahlilleri | Evet             | Yalnızca kendi eklediklerini (`created_by`). Hastanın kendi eklediğini aile değiştiremez. |

### 3.2 Nereden açılır

- **Sade mod: ana ekranın en altında ikincil bir düğme.** İlaç kartı ve "Bu dozu atla"nın altına, ince çerçeveli (dolu değil) "Tahlillerim" düğmesi (56pt, ikonlu) eklenir.
  - Ana ekranın odağı ilaç olarak kalır; düğme kaydırınca görünür ve renkle ana düğmeyle yarışmaz.
  - Alternatif: Sade Ayarlar'da bir satır. Ancak yaşlı kullanıcı Ayarlar'a pek girmez ve bunu "ayar" olarak düşünmez.
- **Sade akış:** büyük "Fotoğraf çek" ve "Galeriden seç" düğmeleri; tarih bugün, tür "Diğer", başlık "Tahlil – 6 Aralık 2026". Kaydet. Ayrıntıları kullanıcı isterse "Bilgileri düzenle"den girer. PDF yükleme sade akışta yer almaz; Sade kullanıcının PDF'leri genelde aile tarafından eklenir.
- **Standart:** dördüncü sekme "Tahlillerim" (Bugün, İlaçlarım, Geçmiş, Tahlillerim). ADR-007 güncellenir. Dört sekmenin 48pt dokunma alanı ve en az 16pt yazı kuralına uyduğu testle denetlenir.
- **Aile:** her yakın kartında, "Rapor"un yanında "Tahlilleri" düğmesi. Rota `yakin/[kisiId]/tahliller/…`; aynı ekran bileşenleri "<ad> için" başlığıyla kullanılır (ilaç sihirbazındaki gibi, ADR-025).

---

## 4. Veri

### 4.1 Telefon (rıza olsun olmasın)

- **Yeni kullanıcıya özel anahtar:** `u:<id>:labResults` (dosyalar dahil bütün tahliller, JSON). `UserScopedStore` öneki ekler. Yeni anahtar olduğu için `schemaVersion` değişmez; mevcut anahtarlara dokunulmaz.
- **Dosyalar:** `Paths.document/labs/<labId>/<fileId>.jpg|pdf` ve küçük resim `<fileId>-k.jpg`. Kayıtta tam yol değil dosya adı tutulur (`photoFile` kuralı).
- **Hesap değişince:** dosya adları kimlikle benzersizdir, ancak ilaç fotoğrafından farklı olarak tahlil başka kullanıcının ekranında görünmemelidir. Liste zaten kullanıcıya özel anahtardan okunduğu için görünmez. Aile tarafının indirdiği önbellek dosyaları (`Paths.cache/labs/`) ise çıkışta ve hesap değişiminde silinir.

### 4.2 Supabase

Migration `…_lab_results.sql`, `db push`'tan önce sana gösterilecek:

```sql
create type public.lab_kind as enum ('kan', 'idrar', 'goruntuleme', 'diger');

create table public.lab_results (
  id uuid primary key,                      -- telefonda üretilir (çevrimdışı ekleme)
  owner_id uuid not null references public.profiles(id) on delete cascade,
  created_by uuid references public.profiles(id) on delete set null,
  title text not null check (char_length(title) between 1 and 80),
  kind public.lab_kind not null default 'diger',
  taken_on date not null,
  place text check (char_length(place) <= 80),
  note text check (char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null,          -- son yazan kazanır (ADR-022)
  server_updated_at timestamptz not null default now()
);

create table public.lab_files (
  id uuid primary key,
  lab_id uuid not null references public.lab_results(id) on delete cascade,
  owner_id uuid not null references public.profiles(id) on delete cascade,
  position smallint not null check (position between 0 and 9),
  mime text not null check (mime in ('image/jpeg', 'application/pdf')),
  size_bytes integer not null check (size_bytes between 1 and 10485760),
  path text not null,                       -- {owner}/{lab}/{file}.jpg|pdf
  thumb_path text,                          -- PDF'te boş
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);
-- en fazla 10 dosya ve kişi başı kota: tetikleyici (bkz. 5)
```

- **Kova:** özel `lab-files` kovası; `file_size_limit` 10 MB, `allowed_mime_types` `image/jpeg` ve `application/pdf`. Yol `{sahip}/{tahlil}/{dosya}.jpg|pdf` ve `{sahip}/{tahlil}/{dosya}-k.jpg`. İlaç fotoğraflarındaki gibi ilk klasör sahibi gösterir.
- **RLS** (yalnızca sahip ve bağlı aile; başka kimse):
  - Okuma (satırlar ve dosyalar): `owner_id = auth.uid()` veya `is_caregiver_of(owner_id)`. Mevcut `can_access_photo_folder` mantığı genel bir `can_access_owner_folder` olarak yeniden kullanılır; eski fonksiyon adı korunur.
  - Ekleme: aynı erişim koşulu, `has_health_consent(owner_id)` ve `created_by = auth.uid()`. Rızasız kayıt sunucuya hiç yazılamaz.
  - Güncelleme ve silme: sahip her şeyi; aile yalnızca `created_by = auth.uid()` olanları (öneri). Silmede rıza aranmaz, çünkü rıza geri alınırken silinebilmelidir (ADR-024).
  - Yakınla bağlantı kaldırılınca aile ne satırları ne dosyaları görür (RLS testi).
- **Tipler:** migration'dan sonra `npm run tipler` çalıştırılır.

### 4.3 Çevrimdışı davranış: öneri **yükleme kuyruğu (hasta), internet şartı (aile)**

- **Hasta telefonu:**
  - Kayıt ve dosyalar önce telefona yazılır, liste hemen güncellenir.
  - Rıza varsa `Outbox`'a iki yeni tür eklenir: `{ kind: 'labResult', id }` ve `{ kind: 'labResultDeleted', id, at }`. Aynı tahlilin art arda değişiklikleri tek girişte birleşir (ilaçtaki kural).
  - Gönderim sırası, yetim satır kalmasın diye **önce dosyalar** (küçük resim, sonra asıl dosya), sonra `lab_results`, sonra `lab_files` satırlarıdır. Yarıda kalırsa bir sonraki eşitlemede kalan dosyalar yüklenir (`upsert`).
  - Yüklenmemiş tahlilin kartında küçük bir "Gönderilmedi" işareti olur. Çıkış onayındaki "Gönderilmemiş N kayıt" sayısına tahliller de eklenir.
- **Aileden gelen tahliller:** `SyncService` imleçle (`server_updated_at`) alır; yalnızca kayıt bilgisi iner.
  - Küçük resimler görününce imzalı adresle çekilir ve `expo-image` diskinde saklanır (`PhotoUrls` yeniden kullanılır).
  - Asıl dosya açılınca indirilir. İnternet yoksa açılmaz, "İnternet bağlantısı gerekiyor" yazar.
- **Aile telefonu:** doğrudan `RemoteLabResultRepository` kullanılır. Ekleme, düzenleme ve silme internet ister; düğmeler kapalıdır (ADR-025 ile aynı).
- **Neden her yerde internet şartı değil:** Rızası olmayan kullanıcı için telefonda saklama zaten gerekiyor. Aynı depo kuyrukla birlikte kullanılınca rızalı kullanıcı da hastane bekleme salonunda internetsiz fotoğraf çekip kaydedebilir.
- **Rıza sonradan verilirse:** `uploadAll`, telefondaki tahlilleri de bir kez kuyruğa koyar.

### 4.4 Katmanlar ve sınıflar

| Katman      | Yeni                                                                                                                                                                                                                                                                                                                       |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| models/     | `lab-result.ts` (tipler, `labKindLabel`, `defaultTitleFor`)                                                                                                                                                                                                                                                                |
| validation/ | `lab-result-input.ts`, `stored-records.ts` eki, `lab-records.ts` (sunucu satırı)                                                                                                                                                                                                                                           |
| utils/      | `lab-library.ts` (gruplama, filtre, arama), `lab-files.ts` (yol, uzantı, boyut sınırı, MIME'den tür)                                                                                                                                                                                                                       |
| services/   | `LabResultService` (ekle, güncelle, sil, dosya ekle/sil/sırala; saat `Clock` ile), `LabResultRepository` arayüzü + `LocalLabResultRepository`, `RemoteLabResultRepository`, `OfflineFirstLabResultRepository`; `LabFileSync` (yükleme ve yetim temizliği); `LabShareService` (birleşik PDF HTML'i saf, yazdırma adaptörde) |
| Adaptörler  | `LabFileStore` (kopyalama, küçültme, küçük resim, silme: `expo-file-system`, `expo-image-manipulator`); `FileViewer` arayüzü + `SystemFileViewer` (`File.preview`), `LabSharePrinter` (paylaş, birleşik PDF)                                                                                                                                                                        |
| hooks/      | `useLabResults` (liste, filtre, arama), `useLabResultForm`, `useLabFilePicker`, `useLabViewer`, `useLabShare`                                                                                                                                                                                                              |
| app/        | Ekranlar (bkz. 7)                                                                                                                                                                                                                                                                                                          |

Arayüz yalnızca iki uygulaması olan yerde kurulur (19. karar): `LabResultRepository` (yerel, uzak, telefon-önce) ve `LabFileStore` (gerçek ve test sahtesi).

---

## 5. Boyut

- **Fotoğraf:** uzun kenar **2048 px**, JPEG **%75**. Tahmini boyut 400–700 KB.
  - İlaç fotoğrafındaki 1080 px'in tahlilde yetmeme nedeni: A4 sayfadaki küçük yazı 1080 px'te doktorun okuyamayacağı kadar bulanıklaşır. Uygulama yazıyı okumaz, ama insanın okuyabilmesi gerekir.
  - Sabitler `utils/photo.ts`'e eklenir: `LAB_PHOTO_MAX`, `LAB_PHOTO_QUALITY`.
- **Küçük resim:** uzun kenar 320 px, JPEG %60, yaklaşık 20–30 KB. Telefonda üretilir ve kendi dosyası olarak yüklenir. Böylece ızgarada asıl dosya indirilmez, internet trafiği küçük kalır.
- **PDF:** telefonda sıkıştırılmaz (güvenilir bir yol yok). Olduğu gibi saklanır.
- **Üst sınır: dosya başına 10 MB.** Üç yerde denetlenir: telefonda seçimde ("Dosya çok büyük. En fazla 10 MB olabilir."), tablo kısıtında ve kovanın `file_size_limit` ayarında.
- **Ücretsiz plan hesabı (1 GB depolama, ayrıca aylık 5 GB indirme trafiği):**

  | Varsayım                                  | Boyut           |
  | ----------------------------------------- | --------------- |
  | Fotoğraflı tahlil, ortalama 2 sayfa       | ≈ 1,3 MB        |
  | PDF tahlil, ortalama                      | ≈ 1 MB          |
  | İlaç fotoğrafları (kişi başı 10 × 150 KB) | ≈ 1,5 MB / kişi |
  | **1 GB'a sığan**                          | ≈ 750 tahlil    |

  Prototipte bu yeterlidir: 20 deneme kullanıcısı × 20 tahlil ≈ 0,5 GB. Asıl darboğaz indirme trafiğidir; küçük resim ve `expo-image` disk önbelleği bunun için var.

- **Kişi başı kota: öneri 100 MB ve en fazla 200 tahlil.** `lab_files` ekleme tetikleyicisi `size_bytes` toplamını denetler; aşılırsa `quota_exceeded` hatası döner. Telefonda mesaj: "Tahlil alanınız doldu. Eski tahlillerden bazılarını silebilirsiniz."
  - Kovanın sınırı ve dosya başına 10 MB kesindir. Kota ise istemcinin bildirdiği boyuta dayanır, bu yüzden bilinen sınırlılık olarak yazılır.
- **Gerçek kullanım notu (ADR-042):** Pro plana (100 GB) geçmek ya da eski tahlilleri yalnızca telefonda tutma seçeneği gelecekte düşünülebilir.

---

## 6. Hesap silme ve rıza geri alma

- **Rıza geri alma (`ConsentService.withdraw`):** eşitleme durur. Önce `medication-photos/<id>/` ve **`lab-files/<id>/`** altındaki bütün dosyalar sayfa sayfa silinir. Sonra `withdraw_health_consent()` çağrılır; bu fonksiyon `lab_results`'ı da siler (`lab_files` cascade ile gider; migration fonksiyonu `create or replace` ile günceller).
  - Telefondaki tahliller ve dosyalar kalır (ilaçtaki kural). Aile hemen erişimini kaybeder.
  - Dosya silme başarısız olursa RPC çağrılmaz, hata gösterilir ve yeniden denenir (yarım silme yok).
- **Hesap silme (`hesabi-sil`):** `delete-account.ts` çekirdeği tek kova yerine kova listesi alır (`['medication-photos', 'lab-files']`). Her kova sayfa sayfa boşaltılır; biri başarısızsa kullanıcı silinmez (ADR-037 ilkesi). Satırlar profil silinince cascade ile gider. Telefonda `u:<id>:labResults`, `Paths.document/labs/` altındaki bu kullanıcının dosyaları ve `Paths.cache/labs/` silinir.
- **Aile üyesi hesabını silerse:** eklediği tahliller hastanın klasöründedir ve hastanın verisi olarak kalır; `created_by` boşalır.
- **Aile bağlantısı kaldırılırsa:** satırlar ve dosyalar yerinde kalır, aile göremez. Aile telefonundaki önbellek bir sonraki açılışta temizlenir.

---

## 7. Ekranlar ve gezinme (mevcut tasarım dili, Stitch yok)

`theme.ts`, `AppText`, `Icon`, `PrimaryButton`, `OptionCard`, `SettingsRow` ve onay pencereleri kullanılır. Kurallar: 18/16/30pt yazı, 56pt ana düğme, 48pt dokunma alanı, 4,5:1 kontrast, `numberOfLines` yok, her dokunulabilir öğede `accessibilityLabel` ve `accessibilityRole`.

| Rota                                                                  | Ekran                                                                                                                                                                            |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `(tabs)/tahliller.tsx` (standart sekme), `tahliller/index.tsx` (sade) | Tahlillerim: arama, yıl/tür çipleri, gruplu ızgara, "Tahlil ekle", ADR-028 notu                                                                                                  |
| `tahliller/ekle.tsx`                                                  | Ekle: 1) dosya kaynağı (Fotoğraf çek / Galeriden seç / Dosya yükle), 2) sayfa önizleme ve "Sayfa ekle", 3) bilgiler (tarih, başlık, tür, yer, not), Kaydet. Sade rolde kısa akış |
| `tahliller/[id]/index.tsx`                                            | Detay: bilgiler, sayfalar, Düzenle / Paylaş / Sil                                                                                                                                |
| `tahliller/[id]/duzenle.tsx`                                          | Bilgileri ve sayfaları düzenle (yalnızca değişen alanlar kaydedilir, `changesOf` gibi)                                                                                           |
| `tahliller/[id]/sayfa.tsx`                                            | Tam ekran: fotoğrafta yakınlaştırma; PDF'te telefonun görüntüleyicisi (`File.preview`: iOS'ta QuickLook, Android'de PDF okuyucu)                                                 |
| `yakin/[kisiId]/tahliller/…`                                          | Aile için aynı dört ekran, "<ad> için" başlığıyla; veri `yakin/[kisiId]/_layout.tsx` sağlayıcısından                                                                             |

```
Sade ana ekran ──"Tahlillerim" (alt, ikincil)──┐
Standart: 4. sekme "Tahlillerim" ──────────────┼──> Tahlillerim ──> Detay ──> Tam ekran sayfa
Aile Paneli › yakın kartı › "Tahlilleri" ──────┘        │            ├──> Düzenle
                                                        └─> Ekle     └──> Paylaş / Sil
```

Bütün yeni etkileşimli bileşenler `components/__tests__/touch-targets.test.tsx` listesine eklenir.

---

## 8. Testler, riskler, adım sırası

### 8.1 Testler

- **Birim (Jest, önce kırmızı):**
  - `lab-library`: yıl/ay gruplaması ve sırası, aynı ay içinde tarih sırası, filtrelerin birleşimi, Türkçe arama ("ı/İ", aksan).
  - `lab-files`: yol üretimi, 10 MB sınırı (tam 10 MB geçer, 1 bayt fazlası geçmez), MIME eşlemesi.
  - Şema: gelecek tarih, boş başlık, uzun alanlar, bozuk kayıt atlanır.
  - `LabResultService` (sahte depo, sahte dosya deposu, sabit saat): ekle, sayfa ekle/sil/sırala, son sayfa silinemez, 10 dosya sınırı, sil (dosyalar da gider).
  - `Outbox`: `labResult` birleşmesi; ekle + sil gönderilmeden birbirini siler.
  - `OfflineFirstLabResultRepository` ve eşitleme sırası (önce dosya, sonra satır); yarıda kalan yükleme tekrarı.
  - `ConsentService.withdraw` ve `AccountDeletionService`: iki kova, silme sırası, hata durumunda RPC çağrılmaz.
  - Kancalar; ekran testleri (boş durum, filtre, silme onayı, internet yokken aile düğmeleri kapalı, sade kısa akış); dokunma alanı listesi.
  - **ADR-028 kilidi:** Tahlil modülleri (`lab-*`, `Lab*`) `services/ai` veya ağ çağrısı yapan bir modülü import edemez. Bu bir dependency-cruiser kuralı olarak eklenir; model şeması yalnızca izin verilen alanları kabul eder.
- **Deno:** `delete-account.test.ts`: iki kova boşaltılır; ikincisi hata verirse kullanıcı silinmez.
- **RLS (`npm run test:rls`, gerçek proje):**
  - Yabancı kullanıcı satır ve dosya okuyamaz, yükleyemez, silemez.
  - Bağlı aile okur ve yükler; hastanın eklediğini silemez ve değiştiremez, kendi eklediğini silebilir.
  - Bağlantı kaldırılınca aile ne satır ne dosya görür; imzalı adres de alamaz.
  - Rıza yokken satır ve dosya eklenemez.
  - Kova 10 MB'tan büyük dosyayı ve `image/png`'yi reddeder.
  - 11. dosya ve kota aşımı reddedilir.
  - Rıza geri alınınca satırlar silinir; hesap silinince klasör boşalır.
  - Testler kendi rızasını verip geri alır (sıra bağımlılığı dersi, `ilerleme.md`).
- **Elle (gerçek telefon):** kamera, galeriden çoklu seçim ve HEIC, Dosyalar'dan PDF, PDF iOS'ta QuickLook ile, Android'de PDF okuyucuyla açılıyor, paylaşım (Mail/WhatsApp'a PDF), uçak modunda ekleme ve internet gelince yükleme, ailenin eklediğinin hastanın telefonunda görünmesi.

### 8.2 Riskler

| Risk                                                                                         | Önlem                                                                                                  |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Yeni yerel paket yok (`File.pickFileAsync` ve `File.preview` SDK 58 `expo-file-system`'de)   | `expo-file-system` zaten derlemede; yine de en sonda tek yeniden derleme ve elle deneme                 |
| `File.preview` bir cihazda beklendiği gibi çalışmaz                                          | `FileViewer` arayüzü: yalnızca `SystemFileViewer` adaptörü değişir (ör. WebView); açılamazsa Türkçe mesaj |
| 1 GB depolama / 5 GB trafik                                                                  | Küçültme, küçük resim, önbellek, kişi başı kota, 10 MB sınırı                                          |
| Büyük fotoğrafta bellek ve süre (galeriden 10 sayfa)                                         | Sırayla işleme, ilerleme göstergesi ("3 / 10 sayfa hazırlanıyor")                                      |
| Yetim dosya (yüklendi, satır yazılamadı)                                                     | Önce dosya, sonra satır; `LabFileSync.removeExcept` ile temizlik (`PhotoSync` kalıbı)                  |
| Paylaşılan telefonda başkasının tahlili                                                      | Kullanıcıya özel anahtar; çıkışta önbellek temizliği; test                                             |
| ADR-028'in aşınması ("şu değer yüksek mi" isteği)                                            | Değer alanı yok, AI/OCR yok, dependency-cruiser kilidi, ekranda sabit not                              |
| Sade modda karmaşıklık                                                                       | Ana ekranda tek ikincil düğme; kısa akış; PDF yalnızca standart ve aile tarafında                      |
| Aile ile hasta aynı tahlili aynı anda düzenler                                               | Son yazan kazanır, `StaleWriteError` (ADR-022)                                                         |
| Metro açıkken dal değiştirme                                                                 | CLAUDE.md kuralı; checkout öncesi Metro durdurulur                                                     |

### 8.3 Adım sırası ve commit grupları

Her grup kendi içinde kırmızı → yeşil → temizlik sırasıyla yapılır. Her commit'te `npm run kontrol` yeşildir. Kırmızı commit'ler bunun dışındadır ve `--no-verify` ile atılır.

1. `docs(plan): 5. parça planı (tahliller)`: bu dosya, onaydan sonra.
2. **Saf alan:** `models/lab-result.ts`, `validation/lab-result-input.ts`, `utils/lab-library.ts`, `utils/lab-files.ts`; ADR-028 dependency-cruiser kilidi.
3. **Telefonda saklama:** `LocalLabResultRepository`, `LabFileStore` (küçültme ve küçük resim), `LabResultService`; `services/index.ts` bağlantısı.
4. **Ekranlar (yalnızca telefon):** Tahlillerim, Ekle (fotoğraf ve galeri), Detay, tam ekran fotoğraf, Düzenle ve Sil; sade ve standart giriş noktaları. Simülatörde deneme.
5. **PDF ve paylaşma:** `File.pickFileAsync` ile PDF seçme, `FileViewer` + `SystemFileViewer` (`File.preview`), birleşik PDF ile paylaşma. Yeni paket ve ara derleme yok.
6. **Sunucu:** migration (sana gösterilir, sonra push), `npm run tipler`, RLS testleri.
7. **Eşitleme:** `RemoteLabResultRepository`, `OfflineFirstLabResultRepository`, `LabFileSync`, `Outbox` türleri, `SyncService`, `uploadAll`.
8. **Aile:** `yakin/[kisiId]/tahliller/…`, panel düğmesi, internet şartı.
9. **Silme:** rıza geri alma ve `hesabi-sil` (Deno testi; fonksiyon yeniden dağıtılır), çıkışta önbellek temizliği.
10. **Dokümanlar:** ADR-041 ve ADR-042, UML (kullanım durumu ve sınıf diyagramına Tahlillerim), `moduler-yapi.md` kanca tablosu, `CHANGELOG.md`, `ilerleme.md`.
11. Elle deneme (simülatör: aile; telefon: sade, Release), sonra main'e birleştirme ve `v0.7-tur5` etiketi.

## Onaylanan kararlar (6 Aralık 2026)

1. Bir tahlile en fazla 10 dosya.
2. Sade: ana ekranın en altında ince çerçeveli ikincil "Tahlillerim" düğmesi; "Aldım"la yarışmayacak kadar sade.
3. Standart: dördüncü sekme "Tahlillerim" (Bugün, İlaçlarım, Geçmiş, Tahlillerim). ADR-007 güncellenir; alt menüdeki dört sekmenin 48pt dokunma alanı ve yazı boyutu kurallarına uyduğu test edilir.
4. Aile bütün tahlilleri görür; yalnızca kendi eklediğini düzenler ve siler. RLS de böyledir.
5. Sade yalnızca fotoğraf ekler (PDF yok).
6. Hasta tarafında yükleme kuyruğu, aile tarafında internet şartı.
7. Fotoğraf 2048 px / JPEG %75; dosya başına 10 MB; kişi başına 100 MB ve 200 tahlil.
8. PDF telefonun görüntüleyicisinde `File.preview` ile açılır (iOS'ta QuickLook, Android'de PDF okuyucu); PDF `File.pickFileAsync` ile seçilir. `expo-document-picker`, `react-native-webview` ve `expo-intent-launcher` eklenmez. `File.preview`, `FileViewer` arayüzünün arkasındadır; çalışmazsa yalnızca adaptör değişir. (6 Aralık 2026, ilk kararın yerine.)
9. **Ek:** Yeni yerel paketler eklendikten sonra yeniden derleme tek seferde, en sonda yapılır.
