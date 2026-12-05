# 2a. Sınıf diyagramı: alan modeli

Diyagram, `src/models/` altındaki veri tiplerini ve aralarındaki ilişkileri gösteriyor. `Medication`, bir doz planını (`DosePlan`) genişletiyor. Plan değişince eski plan `pastPlans` içinde `PastPlan` olarak saklanıyor; böylece geçmiş günler değişmiyor (ADR-012). Veritabanına yalnızca kararı verilmiş dozlar `DoseLog` olarak yazılıyor: alınan doz ve `status: 'skipped'` ile atlanan doz (ADR-032). `Dose` ve `DoseStatus` saklanmıyor, `DoseCalculator` saatten hesaplıyor. `doseLogIdOf` deterministik bir kimlik üretiyor; bu yüzden bir doz iki kez onaylanamıyor. İlacın türe göre değişen davranışı `MedicationForm` sınıf ailesinde; ayrıntısı 2b'de. Alınan dozun zamanlaması `DoseTiming` da saklanmıyor; onay anı ile doz saatinden `doseTimingOf` hesaplıyor (ADR-030). Silinen ilaç `ArchivedMedication` olarak silinme anıyla tutuluyor; Geçmiş ve rapor silinmeden önceki dozları sayıyor (ADR-036). 3. parçanın diğer modelleri: `ReminderSettings` (ikinci hatırlatma, ADR-031), `FamilyAlertNotice` (aileye giden uyarı, ADR-034) ve `AdherenceReport` (PDF raporu, ADR-035). Hesap tarafında `Profile` (saat dilimiyle, ADR-038), `UserRole`, `CareLink` ve `InviteCode` var.

Çıktı: [`cikti/02a-sinif-alan-modeli.svg`](cikti/02a-sinif-alan-modeli.svg), [`cikti/02a-sinif-alan-modeli.png`](cikti/02a-sinif-alan-modeli.png)

```mermaid
classDiagram
  direction LR
  class DosePlan {
    <<type>>
    +times: string[]
    +schedule: Schedule
    +duration: Duration
    +startDate: string
  }
  class PastPlan {
    <<type>>
    +until: string
  }
  class Medication {
    <<type>>
    +id: string
    +name: string
    +dose: string
    +form: MedicationFormKind
    +amount: number
    +unit: string
    +location: string
    +mealTiming: MealTiming
    +stock: number
    +lowStockThreshold: number?
    +markedLow: boolean
    +photoFile: string
    +photoPath: string
    +pastPlans: PastPlan[]
    +createdAt: string
    +updatedAt: string
  }
  class Schedule {
    <<union>>
    kind: daily
    kind: weekdays, days: number[]
  }
  class Duration {
    <<union>>
    kind: continuous
    kind: days, count: number
  }
  class MealTiming {
    <<enumeration>>
    empty
    full
    any
  }
  class DoseLog {
    <<type>>
    +id: string
    +medicationId: string
    +date: string
    +time: string
    +takenAt: string
    +status?: skipped
  }
  class ArchivedMedication {
    <<type>>
    Medication &
    +deletedAt: string
  }
  class DoseTiming {
    <<type>>
    +kind: zamaninda | erken | cok-erken | gec
    +offsetMs: number
  }
  class ReminderSettings {
    <<type>>
    +secondReminder: boolean
  }
  class FamilyAlertNotice {
    <<type>>
    +kind: missed | very_early | late_over_2h
    +medicationName: string
    +scheduledAt: string
    +takenAt: string?
    +deliveryId: string
    +patientId: string
    +doseId: string
  }
  class AdherenceReport {
    <<type>>
    +patientName: string
    +period: ReportPeriod
    +medications: ReportMedication[]
    +total: ReportCounts
    +missed / skipped / early / late
  }
  class Dose {
    <<type>>
    +medication: Medication
    +date: string
    +time: string
    +status: DoseStatus
    +takenAt?: string
    +timing?: DoseTiming
  }
  class DoseStatus {
    <<enumeration>>
    bekliyor
    alindi
    kacirildi
    atlandi
    yarin
  }
  class MedicationForm {
    <<abstract>>
  }
  class Profile {
    <<type>>
    +id: string
    +name: string
    +role: UserRole
    +timeZone?: string
    +createdAt: string
  }
  class UserRole {
    <<enumeration>>
    sade
    standart
    aile
  }
  class CareLink {
    <<type>>
    +id: string
    +personId: string
    +name: string
    +role: UserRole
    +relationLabel: string
    +createdAt: string
  }
  class InviteCode {
    <<type>>
    +code: string
    +expiresAt: string
  }

  DosePlan <|-- Medication : DosePlan &
  DosePlan <|-- PastPlan : DosePlan &
  Medication "1" *-- "0..*" PastPlan : pastPlans
  DosePlan --> Schedule
  DosePlan --> Duration
  Medication --> MealTiming
  Medication ..> MedicationForm : getMedicationForm(form)
  DoseLog "0..*" --> "1" Medication : medicationId
  Dose "0..*" --> "1" Medication
  Dose --> DoseStatus
  Dose ..> DoseLog : alindi / atlandi ise kaydı var
  Dose --> DoseTiming : alindi ise timing
  Medication <|-- ArchivedMedication : Medication &
  AdherenceReport ..> Dose : sayılır
  FamilyAlertNotice ..> Dose : doseId
  Profile --> UserRole
  CareLink --> UserRole
  Profile "1" -- "0..*" CareLink : bağlı kişiler
  Profile "1" -- "0..1" InviteCode : geçerli kod

```
