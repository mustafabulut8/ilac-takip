# Ekran testleri (Maestro)

iOS simülatöründe, Debug derlemeyle, uygulamayı kullanıcı gibi kullanan otomatik testler. Ekran görüntüleri `docs/ekran-goruntuleri/` altına yazılır (rapor için de kullanılır).

## Gerekenler

- Maestro 2.14+ ve Java 17: `brew install openjdk@17 mobile-dev-inc/tap/maestro`
- Debug derlemesi kurulu bir simülatör (`npx expo run:ios` bir kez; gerçek hesabın açık olduğu simülatörü kullanmayın, ayrı bir test simülatörü açın: `xcrun simctl create "iPhone 18 Pro (E2E)" …`)
- Metro: `npx expo start --localhost --dev-client`
- `app/.env.test`'te RLS test hesapları (A: hasta, Sade; B: aile). Gerçek kullanıcı hesabı kullanılmaz.

## Çalıştırma

Önce Metro'yu önbelleği temizleyerek başlatın: `npx expo start --dev-client --clear`. Uzun açık kalan Metro'nun dosya izleyicisi değişiklikleri kaçırabilir; telefon eski kodu çalıştırır ve görüntüler yanıltır (26 Aralık'ta yazı kutusu düzeltmesi bu yüzden telefonda görünmedi).

`app/` klasöründen:

```bash
node e2e/test-verisi.mjs kur                 # A ile B'yi bağlar, ilaç ve tahlil ekler
E2E_DEVICE=<udid> node e2e/hepsi.mjs         # kontroller + D1 görüntüleri
node e2e/test-verisi.mjs temizle             # veriyi siler, hesapların önceki durumunu geri getirir
```

Kesilen bir çalıştırma `E2E_BASLA=<akış>` ile o akıştan sürdürülür (ör. `E2E_BASLA=ekranlar/standart`).

Rapor görüntüleri (`docs/ekran-goruntuleri/rapor/`) ve bütün ekranların görüntüleri (`docs/ekran-goruntuleri/tum-ekranlar/`) gerçekçi örnek veriyle çekilir: hasta "Murat", aile "Mustafa", dört ilaç ve bir haftalık doz geçmişi (bugün biri kaçırılmış), örnek tahlil görselleriyle (`e2e/ornek/`) iki tahlil:

```bash
node e2e/rapor-verisi.mjs kur                # adları değiştirir, ilaç, doz ve tahlil ekler
node e2e/rapor-verisi.mjs cihaz <manifest>   # alınmış dozları hastanın telefonuna yazar (uygulama kapalıyken)
E2E_DEVICE=<udid> node e2e/hepsi.mjs rapor   # 10 rapor ekranı, normal yazı
E2E_DEVICE=<udid> node e2e/hepsi.mjs ekranlar  # bütün ekranlar ve D1, normal ve en büyük yazı
node e2e/rapor-verisi.mjs temizle            # örnek veriyi siler, adları ve ayarları geri getirir
```

Kaçırılan doz için sunucu e-posta göndermesin diye kurulum aile hesabının e-posta uyarısını kapatır, temizlik eski hâline getirir. Hesap e-postası görüntülerde karartılır (Ayarlar ve aile Bildirimler ekranları).

Tek akış: `E2E_DEVICE=<udid> node e2e/calistir.mjs e2e/akislar/01-hasta-v1-ayarlar.yaml`

## Gizlilik

- E-posta ve şifreler yalnızca `.env.test`'ten okunur ve Maestro'ya ortam değişkeni olarak (`MAESTRO_A_EMAIL` vb.) verilir; akış dosyalarına, komut satırına ve depoya yazılmaz.
- Maestro'nun ayrıntılı kayıtları (girilen metinler dahil) geçici klasöre yazılır ve her çalıştırmadan sonra silinir; yalnızca akışların aldığı ekran görüntüleri kopyalanır.
- Girişten sonra iOS'un "Parola Kaydedilsin mi?" sorusuna "Sonra" denir.

## Akışlar

| Dosya                                              | Hesap              | Ne denetler                                                                                                                         |
| -------------------------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------- |
| `01-hasta-v1-ayarlar.yaml`                         | A                  | v1.0: "Yazı boyutu" ve "Uygulama hakkında" bilgi penceresi (yalnızca "Tamam"); KVKK'da "Taslak" yok                                 |
| `02-hasta-b3-hatirlatma-kapat.yaml`                | A                  | B3: "Hatırlatma istemiyorum" ortada büyük onay penceresi açar, "Vazgeç" ayarı değiştirmez, onay değiştirir                          |
| `03-aile-a8-b3-v1.yaml`                            | B                  | B3: Aile Paneli'nde hastanın adıyla uyarı; A8: silme onayında "Bu tahlili Test Sade ekledi"; v1.0: ilaç kartında "İlaç bilgisi" yok |
| `04-hasta-ayari-geri-al.yaml`                      | A                  | B3 temizliği: uyarı ayarı Sesli uyarıya döner                                                                                       |
| `d1-sade.yaml`, `d1-standart.yaml`, `d1-aile.yaml` | A, A (Standart), B | D1: ekran görüntüleri normal ve en büyük yazı boyunda (`hepsi.mjs` yazı boyunu `simctl` ile değiştirir)                             |
| `rapor/`                                           | A, B               | Rapor seti: hoş geldiniz, Sade, Bugün, sihirbaz, Aldım, Aile Paneli, Tahlillerim, Bildirimler, Doktor raporu, Ayarlar               |
| `yardimci/`                                        | —                  | Giriş, çıkış, rol değiştirme                                                                                                        |
| `ortak/`                                           | —                  | Açılış (Metro'ya bağlanma, geliştirici düğmesini gizleme), giriş, çıkış, seçili seçenek denetimi                                    |

Notlar:

- Maestro iOS'ta `checked` özelliğini okumaz; seçenek kartının durumu değerinden okunur (`ortak/secili.yaml`).
- Debug derlemedeki geliştirici araçları düğmesi uygulamanın Ayarlar düğmesinin üstüne biner; `ortak/ac.yaml` onu gizler.
