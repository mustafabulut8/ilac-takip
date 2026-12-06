# 3. Parça Planı

**Tarih:** 2 Aralık 2026 · **Dal:** `feature/tur3` (main'den) · **Durum:** Onaylandı (2 Aralık 2026)

Yol haritasının b maddesi (`docs/ilerleme.md`). Diyagramlarda «planlanan» diye gösterilen kısımlar (`docs/uml/04b`, `04c`, `05`) bu parçada gerçekleşir. Bütün işler TDD ile yapılır (önce kırmızı test), iş mantığı `services/` altındaki sınıflarda, ekranlar ince kalır. ADR-028 her maddede geçerlidir: uygulama yorum yapmaz, yalnızca kullanıcının girdiği saati onay anıyla karşılaştırır.

## 0. Temel ilkeler

- **Durum yine hesaplanır, saklanmaz (ADR-012).** Zamanlama (zamanında, erken, çok erken, geç) saklanmaz; `takenAt` ile planlanan saatten her seferinde hesaplanır. Böylece telefon, aile paneli, PDF ve sunucu görevi aynı sonucu verir, veritabanında ayrıca bir sütun gerekmez.
- **Tek kural seti.** Doz kuralları (`DoseCalculator`, yeni `DoseTiming`) yalnızca `app/src`'de yazılır; sunucu görevi bunların otomatik kopyasını kullanır (D bölümü).
- **Yeni ADR'ler:** ADR-030 … ADR-037 (aşağıda her bölümün sonunda adı var).

---

## A. Doz zamanlaması, çok erken sorusu, "Geri al", "tekrar almayın" bildirimi

### A1. Sınıflandırma (saf)

Yeni saf modül `models/dose-timing.ts`:

```ts
type DoseTiming = "zamaninda" | "erken" | "cok-erken" | "gec";
function doseTimingOf(scheduledAt: Date, takenAt: Date): DoseTiming;
function timingLabel(scheduledAt, takenAt): string | null; // "Erken alındı · 1 saat 10 dk önce"
```

| Fark (onay − doz saati) | Sonuç       | Sınır testleri                     |
| ----------------------- | ----------- | ---------------------------------- |
| −30 dk ≤ fark ≤ +30 dk  | `zamaninda` | tam −30 dk ve tam +30 dk zamanında |
| −2 sa ≤ fark < −30 dk   | `erken`     | −30 dk 1 sn erken; tam −2 sa erken |
| fark < −2 sa            | `cok-erken` | −2 sa 1 sn çok erken               |
| fark > +30 dk           | `gec`       | +30 dk 1 sn geç                    |

- Sınırlar `DoseCalculator.MISSED_AFTER_MS` ile aynı sabitten gelir (30 dk iki yerde yazılmaz).
- `Dose` tipine isteğe bağlı `timing?: DoseTiming` eklenir; `DoseCalculator` alınan dozlarda doldurur. Gece yarısı: doz saati dozun kendi gününe göre hesaplanır (dünün 23:50 dozu bugün 00:10'da alınırsa +20 dk, zamanında).
- **"2 saatten fazla geç"** (e-posta için) ayrı bir sınıf değil; `gec` içinde `isLateOver2h(…)` yardımcı fonksiyonu.

**Gösterim:** Geçmiş günü, Aile Paneli kartı ve PDF'te "Erken alındı · 1 saat 10 dk önce", "Geç alındı · 45 dk sonra". Zamanında alınanlarda ek yazı yok. Süre biçimi saf `formatDuration` (`utils/time.ts`): "45 dk", "1 saat", "2 saat 5 dk".

### A2. Çok erken onayda soru

- `useConfirmDose` onaydan önce `doseTimingOf`'u sorar. `cok-erken` ise tam ekran soru gösterilir (Sade ve Standart aynı bileşen, `components/very-early-prompt.tsx`):
  - Başlık (30pt): "Bu dozun saati 20:00. Şimdi almak istediğinize emin misiniz?"
  - İki büyük düğme (56pt, alt alta, aynı boy): **"Evet, aldım"** ve **"Hayır, yanlışlıkla bastım"**. "Hayır" hiçbir şey yazmaz, önceki ekrana döner.
- Bildirime dokunarak gelen onaylar çok erken olamaz (bildirim doz saatinde gelir); soru yalnızca listeden/ana ekrandan erken basışta çıkar.
- Erken (30 dk–2 sa) onayda soru yok; yalnızca A4'teki bildirim kurulur.

### A3. "Geri al"

- **Onay ekranında:** başarı ekranında 10 saniye büyük **"Geri al"** düğmesi (56pt, ikincil stil). Süre bitince düğme kaybolur. Dokunulunca soru sorulmaz (kullanıcı zaten az önce bastı).
- **Gün içinde Bugün listesinden:** alınan doz kartında "Geri al" (48pt). Burada onay penceresi çıkar: "Bu dozu alınmadı olarak işaretlemek istiyor musunuz?" (`ConfirmDialog`). Yalnızca dozun kendi günü bitene kadar (ve gece yarısından sonra hâlâ görünen dünkü doz için) mümkündür.
- **Sade mod:** onay ekranındaki 10 saniyelik düğme. Sade ana ekranda liste olmadığı için ayrıca "Az önce aldınız · Geri al" satırı, bir sonraki dozun saati gelene kadar.
- **Atlanan doz** (C) da aynı yolla geri alınır ("Atlamayı geri al").

**Servis:** `DoseService.undoDose(state, logId)`:

1. Kayıt yoksa `null` döner (iki kez basılırsa stok iki kez artmaz).
2. Stok formun yeni kuralıyla geri eklenir: `MedicationForm.stockAfterUndo(stock, amount)` (sayılan formlar `+amount`, üst sınır 999; sayılamayanlar değişmez). Atlanan dozda stok değişmez.
3. `DoseLogRepository.removeDose(logId, medication)` kayıt ve stoğu tek `multiSet` ile yazar (`recordDose`'un tersi, aynı "ikisi birden" sözleşmesi).
4. Hatırlatmalar yeniden eşitlenir (doz tekrar Bekliyor; ikinci hatırlatma ve A4 bildirimi buna göre yeniden kurulur/kaldırılır).

**Sunucu:** yeni RPC `undo_dose(p_id, p_amount)` (security invoker, yalnızca sahip): satırı siler; silinen satır `taken` ise ve `p_amount > 0` ise stoğu `least(stock + p_amount, 999)` yapar. Aynı istek tekrar gelirse satır yoktur, stok değişmez.

**Kuyruk (dikkat):** `Outbox`'a `{ kind: 'doseUndone', logId, amount }` girer; anahtarı `dose:<id>` ile aynıdır. **Henüz gönderilmemiş bir `dose` girişi geri alınırsa iki giriş birbirini siler, sunucuya hiçbir şey gitmez.** Aksi hâlde sunucu hiç düşmemiş stoğu artırırdı. Bu durum için önce kırmızı test yazılır.

### A4. Erken alınan doz için "tekrar almayın" bildirimi

- Doz erken veya çok erken alındıysa ve saati henüz gelmediyse, o saatte tek seferlik bildirim kurulur: **"Metformin dozunu 06:30'da aldınız. Tekrar almayın."** Kimlik: `bilgi-<ilaç>-<tarih>-<saat>`. Dokununca Bugün açılır; onay sayfası açılmaz.
- **Sorun:** sürekli ilaçların hatırlatması günlük tekrarlanan bildirimdir; iOS/Android tekrarlanan bildirimin yalnızca bir gününü iptal etmeye izin vermez. Yani o saatte bir de "İlaç saati: … Onaylamak için dokunun" gelirdi.
- **Çözüm:** `ReminderPlanner` doz kayıtlarını da alır (`plan(medications, doseLogs, now, settings)`). Bugünkü dozu erken alınmış ve saati gelmemiş ilaç-saat için tekrarlanan bildirim yerine:
  - bugün: "tekrar almayın" bildirimi,
  - sonraki 7 gün: tek seferlik hatırlatmalar (`-<tarih>` kimlikleri, mevcut süreli ilaç yolu).
    Saat geçtikten sonraki ilk eşitlemede (açılış, öne gelme, onay, 15 dakikalık arka plan görevi) plan tekrarlanan bildirime döner. 7 günlük pencere, uygulama hiç açılmasa da hatırlatmanın kaybolmaması için.
- Geri alınınca eşitleme bilgi bildirimini kaldırır, normal hatırlatma geri gelir.

**ADR-030:** Doz zamanlaması, çok erken sorusu ve "Geri al".

---

## B. İkinci hatırlatma

- Doz 30 dakika içinde onaylanmazsa (yani kaçırıldı sayılacağı anda) bir kez daha: **"Hatırlatma: Metformin 08:00 dozu henüz alınmadı."** Kimlik: `<ilaç>-<saat>-<tarih>-t2`, tek seferlik.
- Tekrarlanan bildirim kullanılamaz (yukarıdaki sebeple tek gün iptal edilemez). Bu yüzden ikinci hatırlatmalar **önümüzdeki 24 saatteki dozlar için tek tek** kurulur. Doz onaylanınca veya atlanınca `cancelSnooze` gibi hemen iptal edilir; planlayıcı da onaylı doza ikinci hatırlatma üretmez.
- Ayarlar > Bildirimler'de **"İkinci hatırlatma"** aç/kapa (varsayılan açık). Ayar telefonda kullanıcıya özel yeni anahtarda: `u:<id>:reminderSettings` (ADR-027 önek kuralı; mevcut anahtarlar değişmez).
- Ertelenen doz için de ikinci hatırlatma aynen kalır (ertelemenin 10 dk'sı 30 dk kuralını değiştirmez, ADR-013).

### Bütçe hesabı (60 bildirim, ADR-026)

Tanımlar: T = tekrarlanan hatırlatma sayısı (her gün olan ilaç-saat başına 1, haftanın belirli günlerinde olan için gün sayısı kadar), G = önümüzdeki 24 saatteki doz sayısı.

| Senaryo                                   | Bugün | 3. parça ile           |
| ----------------------------------------- | ----- | ---------------------- |
| 3 ilaç, günde 5 doz (tipik)               | 5     | 5 + 5 = **10**         |
| 6 ilaç, günde 12 doz                      | 12    | 12 + 12 = **24**       |
| 8 ilaç × 3 saat = 24 doz                  | 24    | 24 + 24 = **48**       |
| Aynısı + 7 günlük süreli ilaç günde 3 kez | 24+21 | 48 + **12** (kırpılır) |

**Yeni sıralama** (`planWithCoverage`): 1) tekrarlanan ilk hatırlatmalar, 2) 24 saat içindeki süreli ilk hatırlatmalar, 3) 24 saat içindeki ikinci hatırlatmalar, 4) kalan süreli hatırlatmalar en yakından. İlk hatırlatma her zaman ikinciden önce gelir. Sığmayan kısım için mevcut `-son` ("Uygulamayı açın") kuralı aynen çalışır; `reminders_until` yalnızca ilk hatırlatmalara göre hesaplanır. 24 saatlik pencere her onayda ve açılışta ileri kayar. Kural önce `ReminderPlanner.budget.test.ts`'e kırmızı test olarak eklenir.

**Sınırlılık:** Uygulama 24 saatten uzun hiç açılmazsa ve hiç onay yapılmazsa ikinci hatırlatmalar durur; ilk hatırlatmalar sürer.

**ADR-031:** İkinci hatırlatma ve bütçedeki yeri.

---

## C. "Bu dozu atla"

- `DoseLog`'a isteğe bağlı `status?: 'skipped'` alanı eklenir; yoksa "alındı" demektir. Mevcut alan adları değişmez, `schemaVersion` artmaz (eski kayıtlar olduğu gibi okunur). `takenAt` atlamada "karar anı"dır; sunucuya `taken_at = null` olarak gider (mevcut `dose_logs_taken_at_matches` kısıtı).
- `DoseStatus`'a `'atlandi'` eklenir. `DoseCalculator.statusOf`: kayıt atlandıysa `atlandi`. İlerleme: "Bugün 2 / 3" sayısında atlanan doz **toplamdan da sayılmaz mı?** → Öneri: atlanan doz toplamda kalır ama alınmış sayılmaz (dürüst gösterim); kartta gri "Atlandı".
- **Akış:** Doz kartında/Sade ana ekranda "Bu dozu atla" (ikincil düğme) → onay penceresi "Bu dozu atlamak istiyor musunuz? Atlanan doz geçmişte 'Atlandı' görünür." → `DoseService.skipDose` (stok değişmez, ikinci hatırlatma iptal). Gerekçe sorulmaz (ADR-028: uygulama sebep yorumlamaz).
- **Sunucu:** `skip_dose(p_id, p_medication_id, p_date, p_time)` RPC'si; `record_dose` ile aynı rıza ve sahiplik kuralları. Kuyrukta `{ kind: 'dose', log, amount: 0 }` aynen kullanılır; `RemoteDoseLogRepository`/`parseDoseLogRow` artık `skipped`'i atmaz, kayıt olarak okur.
- **Görünüm:** Geçmiş (gri nokta ve "Atlandı"), Aile Paneli ("Atlandı"), PDF (atlanan dozlar listesi). Kaçırılan doz uyarısı atlanan doz için çıkmaz.
- **Uyum yüzdesi** (Geçmiş ve PDF): alınan / (alınan + kaçırılan + atlanan). Atlanan doz alınmış sayılmaz ama ayrıca listelenir.

**ADR-032:** Doz atlama.

---

## D. Kaçırılan doz için sunucu görevi

### D1. Akış

```
pg_cron (*/5 dk) ──pg_net──▶ Edge Function `aile-bildirimi` (gizli başlık ile)
   1. Bağlı ve rızası geçerli hastalar (care_links ⋈ has_health_consent)
   2. Her hasta: ilaçlar (silinmemiş), dün+bugün dose_logs, profiles.time_zone
   3. Ortak kurallar: DoseCalculator + DoseTiming → olaylar
        - kaçırıldı: saat + 30 dk geçti, kayıt yok (atlanan hariç)
        - çok erken alındı, 2 saatten fazla geç alındı
   4. family_alerts'e INSERT … ON CONFLICT DO NOTHING RETURNING
        → yalnızca yeni eklenen olaylar gönderilir (aynı doz için tek bildirim)
   5. Her aile üyesi için kanallar (E): panel + (açıksa) e-posta
```

- **Geriye dönük taşma koruması:** yalnızca doz anı `max(bağlantının kurulduğu an, şimdi − 6 saat)` sonrasında olan olaylar. Görev ilk açıldığında veya uzun kesintiden sonra eski dozlar için yağmur gibi e-posta gitmez.
- **Görevin kimliği:** Edge Function `verify_jwt = false`; çağrıyı `x-cron-secret` başlığıyla doğrular. Sır, veritabanında Supabase Vault'ta ve fonksiyonun secrets'ında durur; kodda yok. Veritabanına `service_role` ile bağlanır (yalnızca Edge Function ortamında).
- **Yanlış alarm riski:** telefon internetsizken alınan doz sunucuya ulaşmamış olabilir. Bu yüzden metin "kaçırdı" değil, **"… 08:00 dozu uygulamada işaretlenmedi"** der ve telefonun son eşitleme anını (`device_status.last_synced_at`) ekler: "Telefon en son 07:12'de bağlandı." (ADR-028 diliyle uyumlu.)

### D2. Kuralları paylaşma (iki kural seti yok)

**Öneri: tek kaynak `app/src`, sunucuya otomatik ve denetlenen kopya.**

- Giriş dosyası `app/src/domain/server-rules.ts`: `DoseCalculator`, `doseTimingOf`, olay tespiti (`DoseAlertDetector`) ve kanal dağıtıcısı (`AlertDispatcher`, E) buradan dışa aktarılır. Hepsi zaten `saf-alan-katmani` kuralına tabi (React/Expo/Supabase yok).
- `npm run paylas` betiği (`app/scripts/share-rules.mjs`): giriş dosyasının import ağacını dolaşır, dosyaları `supabase/functions/_shared/kurallar/` altına kopyalar, `@/…` yollarını Deno'nun anladığı göreli `.ts` yollarına çevirir, her dosyaya "Otomatik üretildi, elle değiştirmeyin" başlığı ekler. Ağaç `models/`, `utils/`, `services/` dışına çıkarsa veya izin verilmeyen paket (zod dışında) görürse hata verir.
- `npm run paylas -- --kontrol` `npm run kontrol`'e ve CI'a eklenir: kopya kaynaktan farklıysa kontrol kırmızı olur (Supabase tiplerindeki `npm run tipler` mantığının aynısı).
- Kuralların testleri Jest'te, kaynağın üzerinde çalışır; Edge Function yalnızca veri okuyan/yazan ince bir adaptördür.
- **Uygulamada değişti:** Ağaç `validation/` (satır ayrıştırıcıları, zod), `types/` (üretilen Supabase tipleri) ve `errors/` klasörlerine de uzanıyor; hepsi saf koddur ve izin listesine eklendi. Hasta listesi için `family_alert_patients()` (yalnızca service_role) eklendi, çünkü rıza fonksiyonu `private` şemasında. `alert_deliveries` ve `notification_preferences` E ile birlikte gelecek.
- Düşünülen ve elenenler: ayrı npm paketi/monorepo (Metro ve Expo yapılandırması büyür), Deno'nun dışarıdaki dosyayı doğrudan import etmesi (Supabase dağıtımı `supabase/functions` dışını paketlemeyebilir), SQL'de kuralı yeniden yazmak (ikinci kural seti).

### D3. Saat dilimi

- **Evet, profilde saklanır; sabit varsayılan yok:** `profiles.time_zone text` (boş olabilir, varsayılanı yok). Geçersiz ad kısıtla reddedilir (`check (time_zone is null or now() at time zone time_zone is not null)`; geçersiz adda hata verir).
- Telefon **girişte ve uygulama her açıldığında** cihazın saat dilimini okur (`Intl.DateTimeFormat().resolvedOptions().timeZone`, ör. `Europe/Istanbul`, `Asia/Famagusta`; yeni paket gerekmez). Profildekinden farklıysa veya boşsa `ProfileRepository.updateTimeZone` ile yazar (öne gelmede de bakılır; yolculukta değişir). İnternet yoksa sonraki açılışta yazılır.
- Sunucu görevi bu değeri kullanır. **Saat dilimi boş olan hasta atlanır** ve `logger` ile kaydedilir (yanlış dilimle yanlış alarm vermektense hiç vermemek); telefon bir kez açılınca dolar.
- **Sunucuda hesap:** `DoseCalculator` yerel saat fonksiyonlarıyla çalışır. Değiştirmemek için saf `WallClock` adaptörü (`utils/wall-clock.ts`) anları kullanıcının saat dilimindeki duvar saatine çevirir (`Intl.DateTimeFormat(…, { timeZone }).formatToParts` → yerel `Date`). `now`, `createdAt`, `pastPlans.until` ve `takenAt` bu çevrimden geçer; hesap telefonla birebir aynı olur. Testler Jest'in `Europe/Berlin` ortamında, hasta `Europe/Istanbul` (UTC+3, yaz saati yok) ve `Asia/Famagusta` (kışın UTC+2, yazın UTC+3) iken çalışır: aynı UTC anında iki hastanın dozunun biri kaçırılmış, diğeri bekliyor çıkmalı; Famagusta için yaz ve kış tarihleri ayrı denenir.
- **Uygulamada değişti:** Geçerlilik CHECK kısıtıyla değil tetikleyiciyle denetleniyor (`profiles_check_time_zone`, `pg_timezone_names`'te olmayan ad `invalid_time_zone` ile reddedilir). CHECK kısıtında `now()` gibi değişken fonksiyon kullanmak Postgres'te önerilmiyor; tetikleyici aynı kuralı açıkça yazıyor. Saat dilimi `AuthService.loadProfile`'da yazılır: giriş, kayıt, rol ve ad değişikliği ve her açılış oradan geçer.
- **Sınırlılık:** yaz saati geçişindeki bir saatlik aralıkta fark bir saat şaşabilir (Türkiye'de yaz saati yok). Aile panelinin yakının değil ailenin saat dilimiyle hesaplaması önceden beri var; aynı `WallClock` ile düzeltilebilir, bu parçada yalnızca not edilir.

### D4. Rıza ve bağlantı

- Rızası olmayan hastanın sunucuda verisi zaten yoktur; görev yine de `has_health_consent` ile süzer (rıza geri alınırken yarışa karşı).
- Bağlı aile üyesi yoksa hasta atlanır. Bağlantı kaldırılınca o kişiye artık gönderilmez (alıcı listesi her çalışmada `care_links`'ten okunur).

**ADR-033:** Sunucu görevi, kural paylaşımı ve saat dilimi.

---

## E. Bildirim kanalları (Strategy)

```ts
interface AlertChannel {            // shared domain, saf
  readonly kind: 'panel' | 'email';
  isEnabledFor(prefs: AlertPreferences): boolean;
  send(alert: FamilyAlert, recipient: Recipient): Promise<DeliveryResult>;
}
class PanelChannel implements AlertChannel   // alert_deliveries'e 'panel' satırı yazar
class EmailChannel implements AlertChannel   // EmailSender portu ile (Resend adaptörü)
class AlertDispatcher                        // kanalları sırayla dener; biri hata verirse diğeri sürer
```

- Yalnızca üç olay: **kaçırılan doz**, **çok erken alınan doz**, **2 saatten fazla geç alınan doz**. Erken (30 dk–2 sa) ve 30 dk–2 sa geç olaylar e-posta üretmez; panelde ve Geçmiş'te etiket olarak görünür.
- **Panel kanalı** her zaman açık. Aile Paneli'nde kişi kartının üstünde "Son uyarılar" (son 24 saat), Realtime ile güncellenir; "Gördüm" ile kapanır (`seen_at`).
- **E-posta kanalı:** aile üyesi Ayarlar > Bildirimler'de **"E-posta ile haber ver"** aç/kapa. **Varsayılan açık**; aile Ayarlar'dan kapatabilir. Tercih satırı yoksa açık sayılır.
- **E-posta metni (ADR-028):** konu "İlaç hatırlatması: Ayşe Hanım"; gövde olayı düz cümleyle söyler, tavsiye vermez: "Ayşe Hanım'ın 08:00 Metformin dozu 08:30'a kadar uygulamada işaretlenmedi. Telefon en son 07:12'de bağlandı." Sonunda "Bu bildirim uygulamadaki kayıtlara dayanır. Ayarlar > Bildirimler'den kapatabilirsiniz."
- **Kota koruması:** aile üyesi başına günde en fazla 20 e-posta; aşılırsa yalnızca panel.
- WhatsApp ileride tek bir sınıf olarak eklenebilir (ADR-029).

**ADR-034:** Bildirim kanalları ve e-posta servisi.

---

## F. E-posta servisi

**Öneri: Resend** (Supabase belgelerinde Edge Function örneği var, HTTP API'si tek `fetch`).

- **Ücretsiz plan (kayıt sırasında doğrulanacak):** ayda 3.000, günde 100 e-posta, 1 alan adı.
- **Alan adı yoksa:** yalnızca `onboarding@resend.dev` adresinden ve **yalnızca Resend hesabını açtığın e-posta adresine** gönderilebilir. Yani demoda aile hesabını kendi adresinle açarsan e-posta gelir; başka adreslere API hata döner, hata `alert_deliveries.error`'a yazılır, panel kanalı yine çalışır.
- **Alternatif:** Brevo (günde 300 ücretsiz). Alan adı olmadan tek bir gönderen adresini (ör. Gmail) doğrulayıp herkese gönderebilir; ama Gmail gönderenli e-postalar spam'e düşebilir. Kod `EmailSender` portu üzerinden yazıldığı için değiştirmek tek adaptördür.
- **Anahtar yalnızca Supabase secrets'ta.** Uygulamaya, `.env`'e veya koda girmez.

**Senin yapacakların:**

1. resend.com'da hesap aç (aile hesabında kullanacağın adresle).
2. API Keys → "Create API Key", yetki **Sending access**, alan adı "All". Anahtarı bir yere yazma; terminalde doğrudan kullan.
3. `app/` içinden: `npm run supabase -- secrets set RESEND_API_KEY=re_…`
4. Görev sırrı: `npm run supabase -- secrets set CRON_SECRET=<uzun rastgele>`; aynı değeri Vault'a koymak için sana tek satırlık SQL vereceğim (Dashboard > SQL Editor; migration'a yazılmaz).
5. Dashboard > Database > Extensions'ta `pg_cron` ve `pg_net` açık mı bak (migration da açmayı dener).
6. İleride alan adı alırsan Resend'de alan adını doğrula; yalnızca `ALERT_FROM` sırrı değişir.

---

## G. Doktor için PDF uyum raporu

- **Ekran:** Ayarlar > "Doktor için rapor" (standart ve sade); Aile'de yakının sayfasında "Rapor oluştur". Seçenekler: Son 7 gün, Son 30 gün, Son 3 ay, Özel (başlangıç ve bitiş; büyük düğmeli tarih seçici, `@expo/ui` yerel seçicisi denenir, olmazsa ± gün/ay adımlayıcısı). Bitiş bugünü geçemez; aralık en fazla 1 yıl.
- **İçerik:**
  - Başlık, hastanın adı (`formatPersonName`), dönem, oluşturulma anı.
  - İlaç listesi (ad, doz, saatler, aç/tok); silinmiş ilaç "(silindi: 12 Kasım)" notuyla.
  - İlaç bazında ve toplamda uyum: alınan / (alınan + kaçırılan + atlanan), ör. "%90". Yanında **alınan, kaçırılan ve atlanan sayıları ayrı ayrı** yazılır ("Alınan 38 · Kaçırılan 3 · Atlanan 1"); erken ve geç sayıları da.
  - Listeler: kaçırılan, atlanan, erken ve geç dozlar (tarih, saat, ilaç, onay anı ve fark).
  - Alt not: **"Bu rapor hastanın uygulamada işaretlediği kayıtlara dayanır."** Yorum, renkli değerlendirme veya "iyi/kötü" yok (ADR-028).
- **Mimari:**
  - `services/AdherenceReportService` (saf): ilaçlar + arşivlenmiş ilaçlar + kayıtlar + aralık + `now` → `AdherenceReport` modeli. Günleri `DoseCalculator.getDosesOn` ile dolaşır; yeni kural yazmaz.
  - `utils/report-html.ts` (saf): modeli HTML'e çevirir; **bütün metinler kaçışlanır** (ilaç adına yazılmış `<script>` testi). Yazılar en az 12pt (kâğıt için; ekran kuralı PDF'e uygulanmaz, A4'te okunaklı 12–14pt).
  - `services/PdfExporter` (adaptör): `expo-print` `printToFileAsync` + `expo-sharing` `shareAsync`. Port: `ReportExporter`; testte sahtesi.
  - Kanca `useAdherenceReport`. Ekranlar yalnızca kancayı çağırır.
- **Aile için veri:** sunucudan aralık boyunca `dose_logs` ve **silinmiş dahil** ilaç satırları (RLS zaten izin veriyor). `RemoteDoseLogRepository` aralık alan bir metot kazanır (bugün sabit 35 gün).
- **Yeni yerel paketler:** `expo-print`, `expo-sharing` (`npx expo install`; yeniden derleme gerekir).

**ADR-035:** PDF uyum raporu.

**Uygulamada:** `@expo/ui` tarih seçicisi denenmedi; doğrudan büyük düğmeli ± gün/ay adımlayıcısı kullanıldı. `PdfExporter` için ayrı port (`ReportExporter`) eklenmedi: tek uygulaması var, kanca testi `@/services`'i sahteler (CLAUDE.md soyutlama kuralı). Aile verisi için `RemoteDoseLogRepository.loadSince` ve `MedicationRowsApi.listDeleted` eklendi.

---

## H. Hata: silinen ilacın dozları Geçmiş'te görünmüyor

**Sebep:** `LocalMedicationRepository.remove` ilacı listeden tamamen çıkarıyor; `DoseCalculator` ilaç olmadan dozu üretemiyor, `DoseLog`'da ilaç adı yok.

**Düzeltme (TDD, iki commit):**

1. `test(gecmis): silinen ilacın dozları Geçmiş'te görünmüyor (kırmızı)`: ilaç eklenir, doz alınır, ilaç silinir; o günün Geçmiş'inde doz "Alındı" olarak beklenir. Kaçırılan dozlar da silinme anına kadar görünmeli.
2. `fix(gecmis): …`:
   - Silinen ilaç yeni kullanıcıya özel `medicationArchive` anahtarına taşınır (`deletedAt` ile). `medications` anahtarı ve alan adları değişmez.
   - Arşivdeki ilaç, son planı `pastPlans`'a `until = deletedAt` ile eklenip saatleri boşaltılarak hesaba girer; böylece `DoseCalculator` değişmeden silinme anına kadarki dozları (alınan, kaçırılan, atlanan) üretir, sonrasını üretmez.
   - `HistoryService` ve `AdherenceReportService` arşivi de alır; Bugün ekranı ve hatırlatmalar almaz.
   - Arşiv olmadan silinmiş **eski** ilaçların sahipsiz kayıtları "Silinmiş ilaç" adıyla yalnızca "Alındı" olarak gösterilir (planı bilinmediği için kaçırılan hesaplanamaz).
   - Sunucu tarafında ilaç zaten yumuşak siliniyor (`deleted_at`); aile tarafı satırı arşiv olarak okur.
   - Arayüz: Geçmiş'te ilaç adının yanında "(silindi)".

- **Uygulamada değişti:** ayrı arayüz yerine `MedicationRepository`'ye `loadArchived()` eklendi; silme zaten bu deponun işi (ADR-036).

**ADR-036:** Silinen ilaçların arşivi (ADR-012'deki "Silinen ilaç" satırını günceller).

---

## I. Hesap silme

- **Arayüz:** Ayarlar > Hesap > "Hesabımı sil" ("Yakında" kalkar). Tam ekran onay:
  - Ne silineceğini sade dille sayar: hesap, ilaçlar, doz geçmişi, fotoğraflar, aile bağlantıları, uyarılar. "Bu işlem geri alınamaz."
  - Şifre alanı (yeniden doğrulama) ve kırmızı **"Hesabımı kalıcı olarak sil"** düğmesi; altında aynı boyda "Vazgeç".
- **Akış (`AccountDeletionService`):**
  1. Şifre `signInWithPassword` ile doğrulanır (taze oturum). Yanlışsa "Şifre yanlış", hiçbir şey silinmez.
  2. Edge Function `hesabi-sil` taze erişim anahtarıyla çağrılır. Fonksiyon anahtarı doğrular (`auth.getClaims`) ve `iat` en fazla 5 dakika önce olmalı; değilse reddeder.
  3. Fonksiyon (service_role, yalnızca orada): **önce** `medication-photos/<uid>/` altındaki bütün dosyalar silinir (Storage, kullanıcı silinince dosyaları kendiliğinden silmez); **sonra** `auth.admin.deleteUser(uid)`. Profil silinince `medications`, `dose_logs`, `device_status`, `care_links` (iki yönde de), davet kodları, rıza olayları, `family_alerts`, `alert_deliveries`, tercihler `on delete cascade` ile gider. Fotoğraf silme başarısızsa kullanıcı silinmez, hata döner (yarım silme yok; tekrar denenebilir).
  4. Telefonda: eşitleme durur, hatırlatmalar kaldırılır, kullanıcıya özel bütün yerel anahtarlar ve fotoğraf dosyaları silinir, oturum kapanır, "Hesabınız silindi" ile hoş geldiniz ekranı.
- İnternet yoksa düğme kapalı: "İnternet bağlantısı gerekiyor".
- **Rıza olayları:** silme ile birlikte silinir (KVKK'da veri sahibinin silme talebi). ADR-037'ye not: "Gerçek kullanımda rıza kanıtının yasal saklama süresi boyunca tutulması gerekebilir."
- Aile rolü de aynı yolla silinir (yalnızca kendi bağlantıları, tercihleri ve teslim kayıtları gider).

**ADR-037:** Hesap silme.

---

## J. Küçük ekranlar

- **Profil düzenleme (`profil.tsx`):** Ayarlar > Hesap kartındaki kalemden. Ad alanı, kaydet. `AuthService.updateName` → `formatPersonName` → `ProfileRepository` → `ProfileCache`. Mevcut `validation/auth-input.ts` ad şeması kullanılır. Sade modda da aynı ekran (büyük yazı kuralları zaten tema ile).
- **Bildirim ayarları (`bildirim-ayarlari.tsx`):**
  - Sade/standart: "İkinci hatırlatma" aç/kapa (B). Değişince hatırlatmalar yeniden kurulur.
  - Aile: "E-posta ile haber ver" aç/kapa (E); altında e-postanın gideceği adres ve kapsamı ("Kaçırılan, çok erken ve 2 saatten fazla geç alınan dozlar").
  - Anahtarlar `Switch` değil, 56pt'lik "Açık / Kapalı" seçenek kartı (`OptionCard`), dokunma testi listesine eklenir.

---

## K. Veritabanı, RLS, testler, riskler, sıralama

### K1. Migration'lar (her biri `db push`'tan önce sana gösterilecek)

| Dosya (taslak ad)         | İçerik                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `…_profile_time_zone.sql` | `profiles.time_zone` (boş olabilir, varsayılan yok) + kısıt; `grant update (ad, rol, time_zone)`                                                                                                                                                                                                                                                                                                               |
| `…_dose_undo_skip.sql`    | `undo_dose(p_id, p_amount)`, `skip_dose(…)` (security invoker, `set search_path = ''`, yalnızca `authenticated`)                                                                                                                                                                                                                                                                                               |
| `…_family_alerts.sql`     | `family_alerts` (patient_id, dose_id, medication_id, medication_name, kind ∈ missed/very_early/late_over_2h, scheduled_at, taken_at, created_at; **unique (dose_id, kind)**), `alert_deliveries` (alert_id, caregiver_id, channel ∈ panel/email, sent_at, error, seen_at; unique (alert_id, caregiver_id, channel)), `notification_preferences` (user_id pk, email_alerts bool default true; satır yoksa açık) |
| `…_alert_cron.sql`        | `pg_cron`, `pg_net`; 5 dakikalık iş, sır Vault'tan okunur                                                                                                                                                                                                                                                                                                                                                      |

### K2. RLS kuralları

- `family_alerts`: **okuma** yalnızca `is_caregiver_of(patient_id)`; ekleme/değiştirme/silme `authenticated` için yok (yalnızca service_role).
- `alert_deliveries`: aile üyesi yalnızca kendi satırlarını okur; yalnızca `seen_at`'i günceller (`grant update (seen_at)`).
- `notification_preferences`: herkes yalnızca kendi satırını okur/yazar; e-posta tercihi yalnızca aile rolü için anlamlıdır.
- `undo_dose` / `skip_dose`: mevcut `dose_logs` politikaları geçerli (sahip + rıza); aile çağıramaz.
- `profiles.time_zone`: yalnızca kendi satırı.

### K3. Testler

- **Birim (Jest, önce kırmızı):** `doseTimingOf` sınırları; `formatDuration`; `DoseCalculator` atlandı ve zamanlama; `DoseService.undoDose/skipDose` (çift basış, stok, form çok biçimliliği); `Outbox` dose+undone birbirini siler; `ReminderPlanner` ikinci hatırlatma, erken bilgi bildirimi, bütçe sıralaması; `WallClock` (Berlin ortamı, İstanbul/New York hastası, gece yarısı); `DoseAlertDetector` (taşma koruması, atlanan doz uyarı vermez, tekrar çalışmada aynı olay); `AlertDispatcher` (sahte kanallar, biri hata verince diğeri, kota); `AdherenceReportService`; `report-html` kaçışlama; Geçmiş'te silinen ilaç (H); `AccountDeletionService` (yanlış şifre, internet yok, sıralama); ekran testleri (çok erken sorusu, Geri al 10 sn, atla onayı, profil, bildirim ayarları); dokunma alanı listesi.
- **Paylaşım:** `npm run paylas -- --kontrol` kontrol zincirinde.
- **RLS (`npm run test:rls`, gerçek proje):** yabancı ve hasta `family_alerts` okuyamaz, bağlı aile okur, kimse ekleyemez; tercihlerde başkasının satırı; aile `undo_dose`/`skip_dose` çağıramaz; rızasız `skip_dose` reddedilir; `undo_dose` iki kez stok artırmaz; geçersiz saat dilimi reddedilir; hesap silindikten sonra bağlı ailenin erişimi ve fotoğraf yok.
- **Edge Function:** Deno tarafı ince; `supabase functions serve` ile elle deneme listesi (`supabase/tests/elle/`).
- **Elle (telefonda):** ikinci hatırlatma, "tekrar almayın", e-posta gelişi, PDF paylaşımı.

### K4. Riskler

| Risk                                                           | Önlem                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Tekrarlanan bildirimin tek günü iptal edilemiyor               | A4'teki geçici tek seferlik plan; testli                                  |
| İkinci hatırlatma bütçeyi yer                                  | Öncelik sırası + 24 sa penceresi + `-son` kuralı                          |
| Telefon çevrimdışıyken yanlış "işaretlenmedi" e-postası        | Nötr dil + son bağlantı anı; ileride gecikme süresi ayarlanabilir         |
| Kural kopyasının kaynaktan ayrışması                           | `paylas --kontrol` CI'da                                                  |
| Edge Function saat dilimi                                      | `WallClock` + çok dilli testler; profil alanı                             |
| Geri almada stok iki kez artması / hiç düşmemiş stoğun artması | RPC idempotent; kuyrukta birbirini silme testi                            |
| Resend alan adı sınırı                                         | Demo kendi adresle; panel kanalı her zaman; Brevo alternatifi             |
| Hesap silmede yarım kalma                                      | Önce fotoğraflar, hata olursa kullanıcı silinmez; işlem tekrar edilebilir |
| `expo-print`/`expo-sharing` yeni yerel paket                   | Yeniden derleme; `npx expo install --check`                               |
| pg_cron ücretsiz planda durabilir (proje uyursa)               | Panel uyarısı telefonda hesaplanmaya devam eder (ADR-025)                 |

### K5. Sıralama ve commit grupları

Her grup kendi içinde kırmızı → yeşil → temizlik; her commit'te `npm run kontrol` yeşil (kırmızı commit'ler hariç, `--no-verify`).

1. `docs(plan): 3. parça planı` (bu dosya, onaydan sonra).
2. **H** silinen ilaç Geçmiş'te: `test(gecmis): … (kırmızı)` → `fix(gecmis): …` (sonraki rapor ve zamanlama buna dayanıyor).
3. **A1** zamanlama sınıflandırması ve gösterim (Geçmiş, Aile Paneli).
4. **C** atla (yerel) + migration `dose_undo_skip` (göster → push) + sunucu okuma.
5. **A2–A3** çok erken sorusu ve Geri al (yerel, kuyruk, `undo_dose`).
6. **B + A4 + J(bildirim ayarları, hasta tarafı)** planlayıcı: ikinci hatırlatma, "tekrar almayın", bütçe.
7. **J** profil düzenleme + `time_zone` migration'ı.
8. **D** kural paylaşımı betiği, `WallClock`, `DoseAlertDetector`, `family_alerts` migration'ı, Edge Function, cron.
9. **E + F** kanallar, tercihler, Resend adaptörü, aile bildirim ayarları, panelde "Son uyarılar".
10. **G** PDF raporu (yeni paketler).
11. **I** hesap silme (Edge Function).
12. Dokümanlar: ADR-030…037, UML 04b/04c/05'te «planlanan» etiketlerinin kaldırılması, `CHANGELOG.md`, `ilerleme.md`, `moduler-yapi.md`.

## Onaylanan kararlar (2 Aralık 2026)

1. Aile için e-posta bildirimi **varsayılan açık**; aile Ayarlar'dan kapatabilir.
2. Uyum: alınan / (alınan + kaçırılan + atlanan). PDF'te alınan, kaçırılan ve atlanan sayıları ayrı ayrı yazılır.
3. İkinci hatırlatma: 30 dk sonra, varsayılan açık, 24 saatlik pencere.
4. Geri al: 10 saniye + gün içinde Bugün listesinden onay penceresiyle.
5. Kural paylaşımı: `app/src` tek kaynak + denetlenen otomatik kopya.
6. Hesap silinince rıza kayıtları da silinir; ADR'ye yasal saklama süresi notu eklenir.
7. **Ek:** `profiles.time_zone` sabit varsayılan almaz; telefon girişte ve her açılışta yazar, değişirse günceller. Sunucu görevi bu değeri kullanır. `Europe/Istanbul` ve `Asia/Famagusta` testleri.
8. Migration'lar `db push`'tan önce gösterilir; Resend hesabı E/F adımına gelince açılır.
