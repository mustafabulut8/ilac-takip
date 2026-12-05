# 5. Durum diyagramı: bir dozun durumları

Diyagram, bir dozun `DoseStatus` değerleri arasındaki geçişleri gösteriyor. Durumlar saklanmıyor, her seferinde hesaplanıyor (ADR-012). Telefonda yalnızca kararı verilmiş doz `DoseLog` olarak var: alınan doz kayıt, atlanan doz `status: 'skipped'` kaydı (ADR-032). `DoseCalculator` kayıt varsa `alindi` veya `atlandi`, saat 30 dakikadan fazla geçtiyse `kacirildi`, aksi hâlde `bekliyor` döndürüyor. İlacın eklendiği gün, eklenmeden önceki saatler kaçırılmış sayılmıyor; `yarin` olarak işaretleniyor ve ilerlemeye katılmıyor. Kaçırılan doz sonradan onaylanabiliyor veya atlanabiliyor. Alınan dozun zamanlaması (`DoseTiming`: zamanında, erken, çok erken, geç) ayrı bir durum değil; onay anı ile doz saatinden hesaplanan bir ek (ADR-030). "Geri al" kaydı siliyor ve doz yeniden hesaplanıyor: saat geçmediyse `bekliyor`, geçtiyse `kacirildi`. Geri alma yalnızca dozun kendi gününde yapılabiliyor.

Çıktı: [`cikti/05-durum-doz.svg`](cikti/05-durum-doz.svg), [`cikti/05-durum-doz.png`](cikti/05-durum-doz.png)

```mermaid
stateDiagram-v2
  direction LR
  [*] --> Yarin: İlaç bugün eklendi, saat eklenmeden önceydi
  [*] --> Bekliyor: Doz saati planda (DosePlan)
  Yarin --> [*]: Gün biter (takip ertesi gün başlar)

  Bekliyor --> Alindi: "Aldım" (DoseLog yazılır)
  Bekliyor --> Atlandi: "Bu dozu atla" (status skipped)
  Bekliyor --> Kacirildi: Saat + 30 dk geçti (MISSED_AFTER_MS)
  Kacirildi --> Alindi: Geç onay
  Kacirildi --> Atlandi: "Bu dozu atla"
  Alindi --> Bekliyor: "Geri al" (aynı gün, saat geçmediyse)
  Alindi --> Kacirildi: "Geri al" (aynı gün, saat + 30 dk geçtiyse)
  Atlandi --> Bekliyor: "Geri al"
  Alindi --> [*]
  Atlandi --> [*]

  state Alindi {
    direction LR
    Zamaninda: Zamanında (±30 dk)
    Erken: Erken (30 dk – 2 sa önce)
    CokErken: Çok erken (2 sa'ten önce, soru sorulur)
    Gec: Geç (30 dk'dan sonra)
  }

  Yarin: Başlamadı (yarin)
  Bekliyor: Bekliyor (bekliyor)
  Alindi: Alındı (alindi) · zamanlaması hesaplanır
  Kacirildi: Kaçırıldı (kacirildi)
  Atlandi: Atlandı (atlandi)
```
