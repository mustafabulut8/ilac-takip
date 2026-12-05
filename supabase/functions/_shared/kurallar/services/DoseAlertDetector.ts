// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/services/DoseAlertDetector.ts
import {
  doseLogIdOf,
  isLateOverTwoHours,
  type Dose,
  type DoseLog,
  type Medication,
} from '../models/index.ts';
import { addDays, atTime, parseDate } from '../utils/date.ts';
import { WallClock } from '../utils/wall-clock.ts';

import { DoseCalculator } from './DoseCalculator.ts';

/** Aileye bildirilen olay (ADR-033). Değerler veritabanındaki `family_alerts.kind` ile aynı. */
export type DoseAlertKind = 'missed' | 'very_early' | 'late_over_2h';

export type DoseAlert = {
  /** `dose_logs.id` ile aynı biçim; aynı doz için tek olay (`unique (dose_id, kind)`). */
  doseId: string;
  medicationId: string;
  medicationName: string;
  kind: DoseAlertKind;
  /** Dozun gerçek anı (UTC). */
  scheduledAt: Date;
  /** Yalnızca alınmış dozda: onay anı (ISO, telefonun yazdığı gibi). */
  takenAt?: string;
};

export type DetectInput = {
  medications: Medication[];
  doseLogs: DoseLog[];
  /** Hastanın IANA saat dilimi (`profiles.time_zone`). */
  timeZone: string;
  now: Date;
  /**
   * Bu andan önceki dozlar için olay üretilmez: `max(bağlantı anı, şimdi − 6 saat)`.
   * Görev ilk açıldığında veya uzun kesintiden sonra eski dozlar için uyarı yağmaz.
   */
  since: Date;
};

/**
 * Sunucu görevinin kuralı: hangi doz için aileye haber verilir? Telefondaki doz hesabının
 * (`DoseCalculator`, `doseTimingOf`) aynısını hastanın duvar saatiyle çalıştırır; ikinci bir
 * kural seti yoktur. Saf sınıftır; Edge Function'a `npm run paylas` ile kopyalanır.
 */
export class DoseAlertDetector {
  private readonly doses = new DoseCalculator();

  detect({ medications, doseLogs, timeZone, now, since }: DetectInput): DoseAlert[] {
    const wall = new WallClock(timeZone);
    const wallNow = wall.toWall(now);
    const wallMedications = medications.map((medication) => ({
      ...medication,
      createdAt: wall.toWallIso(medication.createdAt),
      pastPlans: medication.pastPlans.map((plan) => ({
        ...plan,
        until: wall.toWallIso(plan.until),
      })),
    }));
    const wallLogs = doseLogs.map((log) => ({ ...log, takenAt: wall.toWallIso(log.takenAt) }));
    const originalLogs = new Map(doseLogs.map((log) => [log.id, log]));

    // Dün de bakılır: gece yarısını geçen doz (23:50) ertesi gün kaçırılmış olur.
    return [addDays(wallNow, -1), wallNow]
      .flatMap((day) => this.doses.getDosesOn(day, wallMedications, wallLogs, wallNow))
      .map((dose) => ({ dose, scheduledAt: this.instantOf(dose, wall, wallNow) }))
      .filter(({ scheduledAt }) => scheduledAt.getTime() >= since.getTime())
      .flatMap(({ dose, scheduledAt }) => {
        const kind = this.kindOf(dose);
        if (!kind) return [];
        const doseId = doseLogIdOf(dose.medication.id, dose.date, dose.time);
        const takenAt = dose.status === 'alindi' ? originalLogs.get(doseId)?.takenAt : undefined;
        return [
          {
            doseId,
            medicationId: dose.medication.id,
            medicationName: dose.medication.name,
            kind,
            scheduledAt,
            ...(takenAt && { takenAt }),
          },
        ];
      });
  }

  /** Atlanan, bekleyen ve zamanında/erken alınan doz için olay yok. */
  private kindOf(dose: Dose): DoseAlertKind | null {
    if (dose.status === 'kacirildi') return 'missed';
    if (dose.status !== 'alindi' || !dose.timing) return null;
    if (dose.timing.kind === 'cok-erken') return 'very_early';
    return isLateOverTwoHours(dose.timing) ? 'late_over_2h' : null;
  }

  private instantOf(dose: Dose, wall: WallClock, wallNow: Date) {
    return wall.fromWall(atTime(parseDate(dose.date) ?? wallNow, dose.time));
  }
}
