# 1a. Kullanım durumu diyagramı: Yaşlı ve Standart kullanıcı

Bu parça, ilacı kendi telefonunda kullanan iki aktörün kullanım durumlarını gösteriyor; aile tarafı 1b'de. Rollerin ayrımı üç rol kararından geliyor (ADR-015). Yaşlı (Sade mod) ilaç eklemiyor; yalnızca dozunu onaylıyor, hatırlatma alıyor, rızasını veriyor ve davet koduyla ailesini bağlıyor. İlacını ailesi Aile panelinden ekliyor. Standart kullanıcı ilacını kendisi ekliyor ve Geçmiş ekranını kullanıyor. 3. parçada iki role de doz atlama ve "Geri al" (ADR-030, ADR-032), ikinci hatırlatma ayarı (ADR-031), doktor için PDF raporu (ADR-035), profil düzenleme (ADR-038) ve hesap silme (ADR-037) eklendi. 5. parçada iki role de Tahlillerim eklendi (ADR-041): tahlil sonucunun fotoğrafı veya PDF'i saklanıyor, açılıyor ve paylaşılıyor. Sade mod yalnızca fotoğraf ekliyor; uygulama tahlil değerlerini okumuyor ve yorumlamıyor (ADR-028). Aileyle veri paylaşmanın ön koşulu sağlık verisi rızası (ADR-021); rızası olmayan kullanıcı davet kodu üretemiyor. Kesik çizgili ve «planlanan» etiketli öğe yol haritasının 4. parçasından. Mermaid'de kullanım durumu diyagramı olmadığından çizim flowchart ile yapıldı: aktörler dikdörtgen, kullanım durumları oval, sistem sınırı çerçeve.

Çıktı: [`cikti/01a-kullanim-durumu-yasli-standart.svg`](cikti/01a-kullanim-durumu-yasli-standart.svg), [`cikti/01a-kullanim-durumu-yasli-standart.png`](cikti/01a-kullanim-durumu-yasli-standart.png)

```mermaid
flowchart LR
  yasli["«aktör»<br/>Yaşlı (Sade mod)"]
  standart["«aktör»<br/>Standart kullanıcı"]

  subgraph sistem["Sistem sınırı: İlaç Takip uygulaması"]
    uc1([Kayıt / giriş])
    uc2([Rol seçimi])
    uc4([Doz onaylama])
    uc5([Hatırlatma alma])
    uc11([Rıza verme / geri alma])
    uc6([Aile bağlama:<br/>davet kodu üretme])
    uc3([İlaç ekleme])
    uc10([Geçmiş])
    uc12([Doz atlama / geri alma])
    uc13([Bildirim ayarları:<br/>ikinci hatırlatma])
    uc14([Doktor için PDF raporu])
    uc15([Profil düzenleme])
    uc16([Hesabı silme])
    p3(["«planlanan»<br/>Talimattan kritik bilgi"]):::planned
    uc17([Tahlillerim:<br/>ekleme, görüntüleme, paylaşma])
  end

  yasli --- uc1 & uc2 & uc4 & uc5 & uc11 & uc6 & uc12 & uc13 & uc14 & uc15 & uc16 & uc17
  standart --- uc1 & uc2 & uc4 & uc5 & uc11 & uc6 & uc3 & uc10 & uc12 & uc13 & uc14 & uc15 & uc16 & uc17
  standart -.- p3
  uc6 -. "«ön koşul»" .-> uc11

  classDef planned fill:#f4f4f4,stroke:#777,stroke-width:1px,stroke-dasharray:6 4,color:#444
```
