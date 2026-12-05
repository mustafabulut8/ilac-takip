import {
  type AdherenceReport,
  type ArchivedMedication,
  displayNameOf,
  type Dose,
  type DoseLog,
  historicalMedications,
  type Medication,
  type ReportCounts,
  type ReportDoseEntry,
  type ReportPeriod,
  timingLabelOf,
} from '@/models';
import { addDays, parseDate } from '@/utils/date';
import { formatPersonName } from '@/utils/name';

import type { DoseCalculator } from './DoseCalculator';

export type ReportInput = {
  patientName: string;
  medications: Medication[];
  archived: ArchivedMedication[];
  doseLogs: DoseLog[];
  period: ReportPeriod;
  now: Date;
};

/** Sonucu belli olan dozlar; bekleyen ve henüz başlamamış doz sayılmaz. */
const SETTLED = new Set(['alindi', 'kacirildi', 'atlandi']);

const isEarly = (dose: Dose) => dose.timing?.kind === 'erken' || dose.timing?.kind === 'cok-erken';
const isLate = (dose: Dose) => dose.timing?.kind === 'gec';

function countsOf(doses: Dose[]): ReportCounts {
  const taken = doses.filter((dose) => dose.status === 'alindi').length;
  const missed = doses.filter((dose) => dose.status === 'kacirildi').length;
  const skipped = doses.filter((dose) => dose.status === 'atlandi').length;
  const settled = taken + missed + skipped;
  return {
    taken,
    missed,
    skipped,
    early: doses.filter(isEarly).length,
    late: doses.filter(isLate).length,
    adherence: settled === 0 ? null : Math.round((taken / settled) * 100),
  };
}

function entryOf(dose: Dose): ReportDoseEntry {
  const entry: ReportDoseEntry = {
    date: dose.date,
    time: dose.time,
    medicationName: displayNameOf(dose.medication),
  };
  if (!dose.timing || dose.timing.kind === 'zamaninda') return entry;
  return { ...entry, takenAt: dose.takenAt, timingLabel: timingLabelOf(dose.timing) };
}

/**
 * Doktor için uyum raporu (ADR-035). Günleri `DoseCalculator.getDosesOn` ile dolaşır; yeni
 * kural yazmaz. Silinmiş ilaçların silinmeden önceki dozları da sayılır (ADR-036).
 */
export class AdherenceReportService {
  private readonly doses: DoseCalculator;

  constructor(doses: DoseCalculator) {
    this.doses = doses;
  }

  build(input: ReportInput): AdherenceReport {
    const { medications: active, archived, doseLogs, period, now } = input;
    const all = [...active, ...historicalMedications(active, archived, doseLogs)];
    const doses = this.dosesIn(period, all, doseLogs, now);
    const byMedication = (id: string) => doses.filter((dose) => dose.medication.id === id);
    const medications = all
      .filter((medication) => !medication.deletedAt || byMedication(medication.id).length > 0)
      .map((medication) => ({
        id: medication.id,
        name: medication.name,
        dose: medication.dose,
        // Silinmiş ilacın son planı geçmişe taşındı; saatleri arşivdeki son hâlinden okunur.
        times: archived.find((item) => item.id === medication.id)?.times ?? medication.times,
        mealTiming: medication.mealTiming,
        deletedAt: medication.deletedAt,
        counts: countsOf(byMedication(medication.id)),
      }));
    return {
      patientName: formatPersonName(input.patientName),
      period,
      createdAt: now.toISOString(),
      medications,
      total: countsOf(doses),
      missed: doses.filter((dose) => dose.status === 'kacirildi').map(entryOf),
      skipped: doses.filter((dose) => dose.status === 'atlandi').map(entryOf),
      early: doses.filter(isEarly).map(entryOf),
      late: doses.filter(isLate).map(entryOf),
    };
  }

  /** Dönemin sonucu belli dozları, gün ve saat sırasıyla. */
  private dosesIn(period: ReportPeriod, medications: Medication[], logs: DoseLog[], now: Date) {
    const first = parseDate(period.from);
    const last = parseDate(period.to);
    if (!first || !last) return [];
    const result: Dose[] = [];
    for (let day = first; day <= last; day = addDays(day, 1)) {
      result.push(
        ...this.doses
          .getDosesOn(day, medications, logs, now)
          .filter((dose) => SETTLED.has(dose.status)),
      );
    }
    return result;
  }
}
