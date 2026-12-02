import {
  historicalMedications,
  type ArchivedMedication,
  type Dose,
  type DoseLog,
  type Medication,
} from '@/models';
import { addDays, formatDate } from '@/utils/date';

import type { DoseCalculator } from './DoseCalculator';

/** Geçmiş ekranındaki günün rengi: hepsi, bir kısmı, hiçbiri; doz yoksa veya sürüyorsa nötr. */
export type DaySummary = 'all' | 'some' | 'none' | 'open';

export type HistoryDay = { day: Date; date: string; doses: Dose[]; summary: DaySummary };

export type HistoryWeek = {
  days: HistoryDay[];
  taken: number;
  missed: number;
  /** "Bu dozu atla" ile atlanan dozlar (ADR-032). */
  skipped: number;
  /** Yüzde: alınan / (alınan + kaçırılan + atlanan); sonuçlanmış doz yoksa null. */
  adherence: number | null;
};

/** Geçmiş ekranı: haftanın günleri, günlerin özeti ve uyum oranı. Hiçbir şey kaydetmez. */
export class HistoryService {
  private readonly doses: DoseCalculator;

  constructor(doses: DoseCalculator) {
    this.doses = doses;
  }

  /**
   * Bu günden önce eklenmiş ilaç var mı? (Geçmiş'te daha geri gidilebilir mi) Silinmiş
   * ilaçlar da sayılır.
   */
  hasHistoryBefore(
    day: Date,
    medications: Medication[],
    archived: ArchivedMedication[] = [],
    doseLogs: DoseLog[] = [],
  ): boolean {
    return [...medications, ...historicalMedications(medications, archived, doseLogs)].some(
      (medication) => new Date(medication.createdAt) < day,
    );
  }

  /**
   * Pazartesiden başlayan haftanın günleri ve uyum oranı. Silinmiş ilaçların silinmeden
   * önceki dozları da hesaba girer (ADR-036).
   */
  getWeek(
    monday: Date,
    active: Medication[],
    doseLogs: DoseLog[],
    now: Date,
    archived: ArchivedMedication[] = [],
  ): HistoryWeek {
    const medications = [...active, ...historicalMedications(active, archived, doseLogs)];
    const days = Array.from({ length: 7 }, (_, offset): HistoryDay => {
      const day = addDays(monday, offset);
      const doses = this.doses
        .getDosesOn(day, medications, doseLogs, now)
        .filter((dose) => dose.status !== 'yarin');
      return { day, date: formatDate(day), doses, summary: this.summaryOf(doses) };
    });
    const all = days.flatMap(({ doses }) => doses);
    const taken = all.filter((dose) => dose.status === 'alindi').length;
    const missed = all.filter((dose) => dose.status === 'kacirildi').length;
    const skipped = all.filter((dose) => dose.status === 'atlandi').length;
    // Atlanan doz alınmış sayılmaz; uyum payında yoktur, paydadadır.
    const settled = taken + missed + skipped;
    return {
      days,
      taken,
      missed,
      skipped,
      adherence: settled === 0 ? null : Math.round((taken / settled) * 100),
    };
  }

  private summaryOf(doses: Dose[]): DaySummary {
    const taken = doses.some((dose) => dose.status === 'alindi');
    // Atlanan doz gün özetinde alınmamış doz gibidir (gün "hepsi alındı" olmaz).
    const missed = doses.some((dose) => dose.status === 'kacirildi' || dose.status === 'atlandi');
    const pending = doses.some((dose) => dose.status === 'bekliyor');
    if (missed) return taken || pending ? 'some' : 'none';
    return taken && !pending ? 'all' : 'open';
  }
}
