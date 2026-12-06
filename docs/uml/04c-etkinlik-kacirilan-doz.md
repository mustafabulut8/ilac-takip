# 4c. Etkinlik diyagramı: kaçırılan doz tespiti

Diyagram, kaçırılan dozun iki yoldan tespit edildiğini gösteriyor. Sol kol telefondaki hesap: aile paneli açıldığında `FamilyDashboardService.summaryOf` dozları `DoseCalculator` kurallarıyla hesaplıyor; saati 30 dakika geçmiş ve kaydı olmayan doz kaçırılmış sayılıyor ve kırmızı kart gösteriliyor (ADR-025). Sağ kol 3. parçada eklenen sunucu görevi (ADR-033, ADR-034). pg_cron 5 dakikada bir Edge Function `aile-bildirimi`'yi çağırıyor. Görev bağlı hastaların ilaçlarını ve `dose_logs` kayıtlarını okuyor; `DoseAlertDetector` aynı kuralları (uygulamadan kopyalanan `domain/server-rules`) hastanın saat dilimiyle (`WallClock`) çalıştırıp kaçırılan, çok erken ve 2 saatten fazla geç alınan dozları buluyor. `family_alerts`'teki `unique (patient_id, dose_id, kind)` aynı olayın iki kez yazılmasını engelliyor. Her aile üyesi için `AlertDispatcher` kanalları Strategy deseniyle sırayla deniyor: panel kanalı her zaman, e-posta kanalı tercih açıksa ve günlük 20 sınırı aşılmadıysa. Dağıtım kaldığı yerden sürüyor: son 6 saatin uyarılarından teslimatı olmayan kanal gönderiliyor, başarısız e-posta en fazla 3 kez deneniyor. Panel kartı, sunucu aynı doz için uyarı ürettiyse yalnızca "Son uyarılar"da görünüyor. WhatsApp ileride tek bir kanal sınıfı olarak eklenebilir; kapsam dışı (ADR-029).

Çıktı: [`cikti/04c-etkinlik-kacirilan-doz.svg`](cikti/04c-etkinlik-kacirilan-doz.svg), [`cikti/04c-etkinlik-kacirilan-doz.png`](cikti/04c-etkinlik-kacirilan-doz.png)

```mermaid
flowchart TD
  subgraph telefon["Telefonda (panel açıkken)"]
    direction TB
    a1((Aile paneli açılır)) --> a2["useFamilyDashboard → FamilyDashboardService.summaryOf(patientId)"]
    a2 --> a3["DoseCalculator.getDosesOn: saat + 30 dk geçti ve DoseLog yok → kacirildi"]
    a3 --> a4{"Kaçırılan var ve sunucu uyarısı yok mu?"}
    a4 -- evet --> a5["Kırmızı uyarı kartı (MissedAlert)"]
    a4 -- hayır --> a6["Kart yok (varsa 'Son uyarılar'da)"]
  end

  subgraph sunucu["Sunucuda (uygulama kapalıyken de)"]
    direction TB
    s1(("pg_cron: 5 dakikada bir")) --> s2["Edge Function aile-bildirimi<br/>(x-cron-secret, Vault)"]
    s2 --> s3["family_alert_patients(): bağlı hastalar, saat dilimi"]
    s3 --> s4["DoseAlertDetector.detect<br/>kaçırılan, çok erken, 2 saatten fazla geç"]
    s4 --> s5["family_alerts'e yaz<br/>unique (patient_id, dose_id, kind) tekrarı engeller"]
    s5 --> s6["Son 6 saatin uyarıları + teslimatlar okunur"]
    s6 --> s7{"Aile üyesi × kanal:<br/>teslimat yok veya e-posta başarısız ve deneme < 3?"}
    s7 -- hayır --> s9((Son))
    s7 -- evet --> s8{"AlertDispatcher (Strategy)"}
    s8 -- panel --> p1["PanelChannel → alert_deliveries (Realtime)"]
    s8 -- "e-posta açık, günde < 20" --> p2["EmailChannel → Resend"]
    p1 & p2 --> s10["alert_deliveries: hata ve deneme sayısı"] --> s9
    s8 -. "ileride, kapsam dışı" .-> p3["WhatsApp kanalı (ADR-029)"]:::planned
  end

  classDef planned fill:#f4f4f4,stroke:#777,stroke-width:1px,stroke-dasharray:6 4,color:#444
```
