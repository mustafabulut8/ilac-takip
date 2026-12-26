# Gece raporu (25–26 Aralık 2026, v1.0.2)

Bu tur gece, kullanıcı onayı beklenmeden yürütüldü. Yeni özellik eklenmedi, paket güncellenmedi, migration ve Edge Function yayını yapılmadı. Yalnızca `.env.test` test hesapları kullanıldı.

## Ne yapıldı

1. **Üç arayüz düzeltmesi (TDD, her biri önce kırmızı test commit'i):**
   - **Hesap oluştur ekranına geri düğmesi.** Rol seçimine döner. Sebep: `FormScreen` geri düğmesini `router.canGoBack()` ile çizim sırasında karar veriyordu; kayıt ekranında bu `false` geliyordu. Artık düğme hep görünür; basıldığında geri gidilemiyorsa ekranın `fallback` adresine (`/hos-geldiniz`, `/giris`, `/ayarlar`) gidilir.
   - **Kullanım biçimi kaydedilince ekran kapanır.** Ayarlar'a dönülür ve "Kullanım biçimi kaydedildi: …" onayı 5 saniye görünür (`SavedNotice`, `kaydedildi` parametresi).
   - **Başlık + geri düğmesi düzeni.** `FormScreen` (Giriş, Hesap oluştur, Şifremi unuttum, Profil, Tahlil ekle ve düzenle) geri düğmesini başlığın üstünde çiziyordu. Artık başlıkla aynı satırda, `ScreenHeader` gibi. Tarama: geri düğmeli öteki bütün ekranlar zaten `ScreenHeader` kullanıyor; sihirbaz, rapor ve tahlil sayfası görüntülerde aynı satırda. Tur sırasında bir aykırılık daha bulundu: en büyük yazıda form başlığı diğer başlıklardan büyük kalıyordu (1,6 kata karşı 1,4 kat). Bu da test + düzeltmeyle giderildi (`HEADER_TITLE_MAX_FONT_SCALE`).
   - Ayarlar'daki bileşen karmaşıklık ve uzunluk sınırını aştığı için `UsageModeSaved` ve `ReportGroup` ayrı bileşen yapıldı (refactor commit'i).
2. **Bütün ekranlar turu (Maestro):** Oturumsuz, Sade, Standart, Aile ve D1 (üç rol), normal ve en büyük yazıda tamamen geçti. Sonuç: `docs/ekran-goruntuleri/tum-ekranlar/` içinde 174 görüntü ve kök klasördeki D1 görüntüleri.
3. **Tahlil tarihi:** En büyük yazıda Tahlil ekle ve Bilgileri düzenle formlarında tarih tam görünüyor ("26.12.2026", "22.12.2026"; önceki "2..." kesilmesi yok).
4. **E-posta karartma:** `tum-ekranlar/`, D1 ve rapor görüntüleri OCR ile tarandı ve e-posta satırları pikselleştirildi. Son taramada kalan e-posta yok.
5. **Test verisi temizlendi** (`node e2e/rapor-verisi.mjs temizle`). Simülatörün yazı boyu normale alındı, Metro kapatıldı.
6. **Belgeler:**
   - README (tanım, 3 görüntü, kurulum, test komutları);
   - `arayuz-tasarimi.md` (39 ekran);
   - `kalite-raporu.md` (76 testlik RLS tablosu);
   - `ilerleme.md`;
   - CHANGELOG v1.0.2.

## Çıkan sorunlar ve çözümleri

| Sorun                                                                                 | Tür                   | Çözüm                                                                                                                              |
| ------------------------------------------------------------------------------------- | --------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| Yeni kod telefona gitmedi, görüntüler eski arayüzü gösterdi                           | Ortam (Metro)         | Uzun açık kalan Metro'nun dosya izleyicisi değişiklikleri kaçırıyor. `--clear` ile yeniden başlatıldı; `e2e/README.md`'ye yazıldı. |
| Sade ve Aile: tahlil sayfasında "Tahlili sil" en büyük yazıda ekranın altında kalıyor | Test akışı            | Bekleme, sayfa başındaki "Sayfalar" başlığına alındı.                                                                              |
| Standart: Ayarlar'da "Kullanım biçimi"ne yukarı kaydırınca dokunuş başlığa gidiyor    | Test akışı            | Saydam başlığın arkasındaki satır "görünür" sayılıyor. `centerElement: true` ile satır ortaya getirildi.                           |
| Aile: "Profili düzenle" dokunuşu geçiş bitmeden yapılınca Ayarlar'da kalınıyor        | Test akışı (kararsız) | Önce satır beklendi, dokunuş profil ekranı açılana kadar `retry` ile yinelendi.                                                    |
| Kullanım biçimi akışı kayıttan sonra ekranın açık kalmasını varsayıyordu              | Test akışı            | `ortak/rol.yaml` artık onay bandını ("Kullanım biçimi kaydedildi") bekliyor.                                                       |
| Form başlığı en büyük yazıda diğer başlıklardan büyük                                 | Uygulama              | Kırmızı test ve düzeltme: iki başlık da aynı sabiti kullanıyor.                                                                    |
| OCR aracı 174 dosyayı tek çağrıda işlerken takıldı                                    | Araç                  | Dosya dosya, 30 saniye zaman sınırıyla çalıştırıldı.                                                                               |
| En büyük yazıda bölünen e-postanın ilk parçası ("ilac-") OCR eşleşmesinden kaçtı      | Araç                  | Eşleşme genişletildi, bütün görüntüler yeniden tarandı.                                                                            |

## Geçti/kaldı

| Denetim                                              | Sonuç                                                          |
| ---------------------------------------------------- | -------------------------------------------------------------- |
| Kayıt ekranında geri düğmesi (TDD)                   | Geçti                                                          |
| Kullanım biçimi kaydı: Ayarlar'a dönüş ve onay (TDD) | Geçti (birim testi ve Maestro)                                 |
| Başlık + geri düğmesi aynı satırda, aynı boyda (TDD) | Geçti                                                          |
| Ekranlar: oturumsuz, normal ve en büyük              | Geçti                                                          |
| Ekranlar: Sade, normal ve en büyük                   | Geçti                                                          |
| Ekranlar: Standart, normal ve en büyük               | Geçti                                                          |
| Ekranlar: Aile, normal ve en büyük                   | Geçti                                                          |
| D1 Sade, Standart, Aile, normal ve en büyük          | Geçti                                                          |
| Tahlil tarihi en büyük yazıda tam                    | Geçti (görüntüyle)                                             |
| E-posta karartma                                     | Geçti (OCR: 0 kalan)                                           |
| `npm run kontrol`                                    | Geçti: 160 dosya, **1757 test**; 0 lint hatası (19 eski uyarı) |
| `npm run test:rls`                                   | Geçti: **76 / 76**                                             |
| Deno (`npm run sunucu`)                              | Geçti: **18 / 18**                                             |

## Atlananlar ve açık kalanlar

- Atlanan adım yok.
- Bilinçli olarak kalan kısıt: en büyük yazıda "Zaten hesabım var · Giriş yap" iki satıra bölünüyor (kullanıcının kararı).
- Maestro testleri CI'da çalışmıyor; simülatörde elle çalıştırılıyor.
- Android'de deneme yapılmadı.
