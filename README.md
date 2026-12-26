# Yaşlılar için İlaç Takip ve Aile Bilgilendirme Sistemi

Yaşlı bireylerin ilaçlarını zamanında almasına yardımcı olan ve kaçırılan dozlarda yakınlarını bilgilendiren bir mobil uygulama. Bu depo, bitirme projesinin kaynak kodunu ve belgelerini içerir.

> **Durum:** v1.0.1 (26 Aralık 2026). Kod dondurulmuştur; yapay zekâ ile ilaç bilgisi gelecek çalışmadır (ADR-047). Değişiklikler için [CHANGELOG.md](CHANGELOG.md), kararlar için [docs/kararlar.md](docs/kararlar.md).

## Özellikler

- **Üç kullanım biçimi:** Sade (ileri yaş için büyük yazı, tek dokunuşla onay), Standart (ilaçlarını kendisi yöneten kullanıcı) ve Aile (yakınını takip eden kişi).
- **İlaç yönetimi:** 9 adımlı ekleme sihirbazı, on ilaç şekli (tablet, şurup, damla…), stok takibi ve "bitmek üzere" uyarısı.
- **Hatırlatmalar:** İlaç saatinde bildirim, 10 dakika erteleme, 30 dakika sonra ikinci hatırlatma, sesli uyarı.
- **Aile bilgilendirme:** Kodla eşleşme; kaçırılan, çok erken ya da geç alınan dozlar aile panelinde ve isteğe bağlı e-postayla.
- **Tahliller:** Tahlil sonucunun fotoğrafı saklanır ve yakınla paylaşılır; uygulama sonuçları yorumlamaz.
- **Doktor için rapor:** Seçilen dönemin dozlarını PDF olarak hazırlar.
- **Erişilebilirlik:** Gövde yazısı 18pt, düğmeler 56pt, dokunma alanı en az 48pt, kontrast en az 4,5:1; telefonun en büyük yazı boyunda da taşma yok.

| Sade ana ekran                                                              | Aile paneli                                                           | Standart: Bugün                                                    |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------ |
| ![Sade ana ekran](docs/ekran-goruntuleri/rapor/rapor-02-sade-ana-ekran.png) | ![Aile paneli](docs/ekran-goruntuleri/rapor/rapor-06-aile-paneli.png) | ![Bugün](docs/ekran-goruntuleri/rapor/rapor-03-standart-bugun.png) |

Bütün rapor görüntüleri `docs/ekran-goruntuleri/rapor/`, normal ve en büyük yazı boyundaki bütün ekranlar `docs/ekran-goruntuleri/tum-ekranlar/` klasöründedir.

## Teknolojiler

| Alan                        | Teknoloji                                                 |
| --------------------------- | --------------------------------------------------------- |
| Mobil uygulama              | React Native, Expo SDK 58, TypeScript                     |
| Gezinme                     | Expo Router                                               |
| Hesap, veritabanı, dosyalar | Supabase (Auth, Postgres ve RLS, Storage, Edge Functions) |
| Bildirimler                 | Expo Notifications                                        |
| Test                        | Jest, Testing Library, Deno test, Maestro                 |

Mimari ve katmanlar için [docs/moduler-yapi.md](docs/moduler-yapi.md), kalite ölçümleri için [docs/kalite-raporu.md](docs/kalite-raporu.md).

## Kurulum

Gereksinimler: Node.js (LTS) ve npm, Xcode (iOS) veya Android Studio. Uygulama yerel modüller kullandığı için Expo Go yerine geliştirme sürümüyle açılır. Hedef platformlar iOS ve Android'dir.

1. Depoyu alın ve uygulama klasörüne geçin:

   ```bash
   git clone https://github.com/mustafabulut8/ilac-takip.git
   cd ilac-takip/app
   npm install
   ```

2. `.env.example` dosyasını `.env` adıyla kopyalayıp Supabase adresini ve herkese açık (anon) anahtarı yazın. `.env` asla commit edilmez.

3. Geliştirme sürümünü kurup çalıştırın:

   ```bash
   npm run ios       # ya da: npm run android
   npx expo start --dev-client
   ```

Veritabanı şeması `supabase/migrations/` altındadır; `npm run supabase -- db push --remote` ile uygulanır.

## Testler

Bütün komutlar `app/` klasöründe çalışır:

```bash
npm run kontrol   # tip, lint, katman kuralları, kullanılmayan kod, Deno testleri, Jest ve kapsam
npm test          # yalnızca Jest ve kapsam raporu (app/coverage/)
npm run test:rls  # veritabanı erişim kuralları, gerçek test projesinde (.env.test gerekir)
npm run metinler  # arayüz metinleri tablosunu (docs/arayuz-metinleri.md) yeniden üretir
```

- `npm run kontrol` her değişiklikten sonra çalıştırılır; GitHub Actions da her push ve pull request'te çalıştırır.
- `npm run test:rls` için `.env.test.example` dosyasını `.env.test` adıyla kopyalayıp yalnızca test hesaplarını yazın.
- Simülatörde ekran testleri Maestro ile çalışır; ayrıntılar [app/e2e/README.md](app/e2e/README.md) dosyasındadır.
- Bildirim, kamera ve titreşim yalnızca gerçek telefonda denenebilir.
