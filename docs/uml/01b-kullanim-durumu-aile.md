# 1b. Kullanım durumu diyagramı: Aile üyesi ve zamanlanmış görev

Bu parça, aile üyesinin ve sunucu görevinin kullanım durumlarını gösteriyor. Aile üyesi, yakınının ürettiği 6 haneli davet koduyla bağlanıyor (ADR-023). Ardından Aile panelinden yakınının bugünkü dozlarını, kaçırılan doz uyarısını ve ilacın telefona ulaşıp ulaşmadığını izliyor (ADR-025). Yakını için ilaç eklerken Standart kullanıcının sihirbazını kullanıyor («include»); başlıkta yalnızca "<yakın adı> için" yazıyor. 3. parçada aile üyesi panelde "Son uyarılar"ı görüp "Gördüm" ile kapatıyor, e-posta tercihini seçiyor ve yakını için PDF raporu oluşturuyor (ADR-034, ADR-035); hesabını da silebiliyor (ADR-037). Zamanlanmış görev bir insan değil: pg_cron 5 dakikada bir çalıştırıyor ve uygulama kapalıyken kaçırılan, çok erken ve 2 saatten fazla geç alınan dozları bulup aileye panel ve e-postayla bildiriyor (ADR-033). 5. parçada aile üyesi yakınının tahlillerini görüyor ve yakını için tahlil ekliyor; yakınının bütün tahlillerini internet varken değiştirip silebiliyor (ADR-041, 7 Aralık güncellemesi). Eklediği dosya yüklenince kendi telefonunda kopyası kalmıyor (ADR-043). Kritik bilgi kesik çizgiyle gösterildi; 4. parçada gelecek.

Çıktı: [`cikti/01b-kullanim-durumu-aile.svg`](cikti/01b-kullanim-durumu-aile.svg), [`cikti/01b-kullanim-durumu-aile.png`](cikti/01b-kullanim-durumu-aile.png)

```mermaid
flowchart LR
  aile["«aktör»<br/>Aile üyesi"]

  subgraph sistem["Sistem sınırı: İlaç Takip uygulaması"]
    uc1([Kayıt / giriş])
    uc2([Rol seçimi])
    uc7([Davet kodu ile bağlanma])
    uc8([Aile panelinden takip])
    uc9([Yakın için ilaç ekleme])
    uc3([İlaç ekleme<br/>sihirbazı])
    uc10([Son uyarılar ve<br/>e-posta tercihi])
    uc11([Yakın için PDF raporu])
    uc12([Hesabı silme])
    uc13([Kaçırılan, çok erken,<br/>geç doz bildirimi])
    p3(["«planlanan»<br/>Talimattan kritik bilgi"]):::planned
    uc14([Yakının tahlilleri:<br/>görüntüleme, ekleme])
  end

  gorev["«aktör»<br/>Zamanlanmış görev (pg_cron)"]

  aile --- uc1 & uc2 & uc7 & uc8 & uc9 & uc10 & uc11 & uc12 & uc14
  aile -.- p3
  uc9 -. "«include»" .-> uc3
  gorev --- uc13
  uc13 -. "«extend»" .-> uc10

  classDef planned fill:#f4f4f4,stroke:#777,stroke-width:1px,stroke-dasharray:6 4,color:#444
```
