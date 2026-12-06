# 2c. Sınıf diyagramı: ilaç, doz ve bildirim servisleri

Diyagram, ilaç ve doz iş mantığını taşıyan servis sınıflarını ve bunların bağlı olduğu en küçük arayüzleri (port) gösteriyor. Servisler somut sınıfı tanımıyor, yalnızca arayüzü biliyor: `MedicationRepository`, `DoseLogRepository`, `ReminderScheduler`, `DoseReminders`, `ReminderContext`, `PhotoStore`, `ILogger`. Saat bile `Clock` olarak dışarıdan veriliyor. Bu tasarım bağımlılığın tersine çevrilmesi ve constructor ile enjeksiyon kararlarına dayanıyor (ADR-002, ADR-019). Testlerde aynı arayüzlere sahte nesneler veriliyor. `NotificationService` iki arayüzü birden uyguluyor; hangi hatırlatmanın kurulacağına saf `ReminderPlanner` karar veriyor (60 bildirim bütçesi, ADR-026). 3. parçada planlayıcı `ReminderContext` üzerinden doz kayıtlarını ve ayarı alıyor: 30 dakika sonra ikinci hatırlatma ve erken alınan doz için "Tekrar almayın" bildirimi (ADR-031). `DoseService` onay, atlama ve geri almadan sonra `DoseReminders.sync` ile hatırlatmaları düzeltiyor (ADR-030, ADR-032). `AdherenceReportService` PDF raporunun sayımını yapıyor (ADR-035). Ok türleri: içi boş üçgen ve kesik çizgi uygulama (realization), düz ok ilişki, kesik ok bağımlılık, dolu baklava sahiplik (composition). Aileye bildirim kanalları Strategy deseniyle: `AlertChannel` arayüzünü `PanelChannel` ve `EmailChannel` uyguluyor, `AlertDispatcher` sırayla deniyor; e-posta servisi `EmailSender` portunun arkasında (Resend). Bu sınıflar uygulamada yazılıp sunucu görevine kopyalanıyor (ADR-033, ADR-034). Kesik çizgili WhatsApp kanalı kapsam dışı (ADR-029).

Çıktı: [`cikti/02c-sinif-ilac-doz-servisleri.svg`](cikti/02c-sinif-ilac-doz-servisleri.svg), [`cikti/02c-sinif-ilac-doz-servisleri.png`](cikti/02c-sinif-ilac-doz-servisleri.png)

```mermaid
classDiagram
  direction LR
  class MedicationService {
    -medications: MedicationRepository
    -doseLogs: DoseLogRepository
    -photos: PhotoStore
    -reminders: ReminderScheduler
    -now: Clock
    +load() StoredData
    +syncReminders(medications)
    +add(current, input) MedicationResult
    +update(current, id, changes) MedicationResult
    +remove(current, id) MedicationResult
  }
  class DoseService {
    -doseLogs: DoseLogRepository
    -reminders: DoseReminders
    -doses: DoseCalculator
    -now: Clock
    +confirmDose(state, medicationId, date, time) DoseState
    +skipDose(state, medicationId, date, time) DoseState
    +undoDose(state, logId) DoseState
  }
  class DoseCalculator {
    -MISSED_AFTER_MS$
    +isTaken(doseLogs, medicationId, date, time) boolean
    +timingIfConfirmedAt(date, time, now) DoseTiming
    +canUndo(date, now) boolean
    +getTodayDoses(medications, doseLogs, now) Dose[]
    +getVisibleDoses(medications, doseLogs, now) Dose[]
    +getDosesOn(day, medications, doseLogs, now) Dose[]
    +progressOf(doses)
    +groupByPeriod(doses) DoseGroup[]
    +nextPending(doses) Dose
    +focusDose(doses, now) Dose
  }
  class HistoryService {
    +hasHistoryBefore(day, medications, archived, doseLogs) boolean
    +getWeek(monday, medications, doseLogs, now, archived) HistoryWeek
  }
  class AdherenceReportService {
    +build(input) AdherenceReport
  }
  class ReminderSettingsService {
    +load() ReminderSettings
    +update(settings, medications)
  }
  class ReminderContext {
    <<interface>>
    +doseLogs() DoseLog[]
    +settings() ReminderSettings
  }
  class AlertChannel {
    <<interface>>
    +kind
    +isEnabledFor(recipient) boolean
    +send(alert, recipient, now)
  }
  class PanelChannel
  class EmailChannel {
    -sender: EmailSender
    DAILY_LIMIT = 20
  }
  class EmailSender {
    <<interface>>
    +send(to, subject, text)
  }
  class AlertDispatcher {
    -channels: AlertChannel[]
    +dispatch(alert, recipient, now, only) Delivery[]
  }
  class WhatsApp["WhatsApp kanalı «kapsam dışı»"]
  class NotificationService {
    -api: NotificationsApi
    -planner: ReminderPlanner
    +normalizeDate(timestamp)$ Date
    +sync(medications)
    +cancelMedication(medication)
    +clearAll()
    +snooze(dose)
    +cancelSnooze(medicationId, date, time)
    +onCoverage(listener)
    +subscribeToDoseTaps(onTap)
  }
  class ReminderPlanner {
    +notificationId(medicationId, time)$ string
    +plan(medications, now, options) Reminder[]
    +planWithCoverage(medications, now)
    +doseContent(medication, time, date) ReminderContent
  }
  class PhotoService {
    +savePhoto(sourceUri, baseName) string
    +photoUri(fileName) string
    +deletePhoto(fileName)
  }
  class MedicationRepository {
    <<interface>>
  }
  class DoseLogRepository {
    <<interface>>
  }
  class ReminderScheduler {
    <<interface>>
    +sync(medications)
    +cancelMedication(medication)
  }
  class DoseReminders {
    <<interface>>
    +cancelSnooze(medicationId, date, time)
    +sync(medications)
  }
  class PhotoStore {
    <<interface>>
    +savePhoto(sourceUri, baseName) string
    +deletePhoto(fileName)
  }
  class NotificationsApi {
    <<type>>
    expo-notifications alt kümesi
  }
  class Clock {
    <<type>>
    Date döndüren fonksiyon
  }
  class ILogger {
    <<interface>>
    +info(message, details)
    +warn(message, details)
    +error(message, details)
  }
  class LogSink {
    <<interface>>
    +write(level, message, details)
  }
  class Logger {
    -sinks: LogSink[]
    +addSink(sink)
  }
  class ConsoleSink

  ReminderScheduler <|.. NotificationService
  DoseReminders <|.. NotificationService
  NotificationService --> ReminderContext
  PhotoStore <|.. PhotoService
  ILogger <|.. Logger
  LogSink <|.. ConsoleSink
  Logger o-- LogSink : sinks
  NotificationService *-- ReminderPlanner
  NotificationService --> NotificationsApi
  MedicationService --> MedicationRepository
  MedicationService --> DoseLogRepository
  MedicationService --> PhotoStore
  MedicationService --> ReminderScheduler
  DoseService --> DoseLogRepository
  DoseService --> DoseReminders
  DoseService --> DoseCalculator
  HistoryService --> DoseCalculator
  AdherenceReportService --> DoseCalculator
  ReminderSettingsService --> ReminderScheduler
  MedicationService ..> Clock
  DoseService ..> Clock
  NotificationService ..> Clock
  MedicationService ..> ILogger : logger
  DoseService ..> ILogger : logger
  AlertChannel <|.. PanelChannel
  AlertChannel <|.. EmailChannel
  AlertChannel <|.. WhatsApp
  EmailChannel --> EmailSender
  AlertDispatcher o-- AlertChannel : channels

  style WhatsApp fill:#f4f4f4,stroke:#777,stroke-dasharray:6 4
```
