# 4b. Etkinlik diyagramı: doz onay kararı

Diyagram, kullanıcı "Aldım"a bastığında verilen kararları gösteriyor (3. parça, ADR-030). Doz daha önce kaydedilmişse (`isTaken`, alındı veya atlandı) yeni kayıt yazılmıyor. Onay anı doz saatinden 2 saatten fazla önceyse (`timingIfConfirmedAt` → `cok-erken`) önce "Yine de alındı mı?" sorusu soruluyor. Onaylanınca `DoseService.confirmDose` `DoseLog` yazıyor, stok formun kuralıyla düşüyor, ertelenmiş bildirim kaldırılıyor ve hatırlatmalar yeniden kuruluyor. Doz saatinden önce onaylanan doz için `ReminderPlanner` doz saatinde "Tekrar almayın" bilgi bildirimi kuruyor. Onaydan sonraki 10 saniyede "Geri al" soru sormadan, sonra gün içinde onay penceresiyle kaydı kaldırıyor; alınmış dozun stoğu geri ekleniyor (`undo_dose`). Zamanlama saklanmıyor, her seferinde onay anı ile doz saatinden hesaplanıyor (`doseTimingOf`): ±30 dakika zamanında, 30 dakika–2 saat önce erken, daha önce çok erken, 30 dakikadan sonra geç. Çok erken ve 2 saatten fazla geç doz, sunucu görevi tarafından aileye bildiriliyor (4c). Bu sınıflandırma tıbbi yorum değil, iki saatin farkı (ADR-028).

Çıktı: [`cikti/04b-etkinlik-doz-onay-karari.svg`](cikti/04b-etkinlik-doz-onay-karari.svg), [`cikti/04b-etkinlik-doz-onay-karari.png`](cikti/04b-etkinlik-doz-onay-karari.png)

```mermaid
flowchart TD
  start(("'Aldım' dokunuşu")) --> lock{"Onay sürüyor mu?<br/>(useConfirmDose kilidi)"}
  lock -- evet --> ignore[Yok sayılır] --> e0((Son))
  lock -- hayır --> taken{"isTaken(doseLogs, ...)<br/>alındı veya atlandı"}
  taken -- evet --> already["formun alreadyConfirmedMessage()"] --> e0
  taken -- hayır --> early{"isVeryEarly: doz saatinden<br/>2 saatten fazla önce mi?"}
  early -- evet --> q["VeryEarlyPrompt: 'Yine de alındı mı?'"]
  q -- hayır --> e0
  q -- evet --> save
  early -- hayır --> save["DoseService.confirmDose<br/>DoseLog yazılır, stockAfterDose ile stok düşer"]
  save --> snooze["cancelSnooze + reminders.sync<br/>(doz saatinden önceyse 'Tekrar almayın' bilgi bildirimi)"]
  snooze --> outbox["Rıza varsa Outbox → record_dose"]
  outbox --> ok["Onay ekranı; 10 sn 'Geri al'"]
  ok --> undo{"'Geri al'a basıldı mı?"}
  undo -- "10 sn içinde" --> revert
  undo -- "sonra, aynı gün" --> confirm["ConfirmDialog: geri alınsın mı?"]
  confirm -- evet --> revert["DoseService.undoDose<br/>kayıt silinir, stok geri eklenir, Outbox → undo_dose"]
  confirm -- hayır --> e1
  revert --> pending["Doz yeniden Bekliyor (süresi geçtiyse Kaçırıldı)"] --> e1((Son))
  undo -- hayır --> e1
```
