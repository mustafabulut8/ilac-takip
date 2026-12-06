// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/adherence-report.ts
import type { MealTiming } from './schedule.ts';

/** Raporun günleri, ikisi de dahil (YYYY-MM-DD). */
export type ReportPeriod = { from: string; to: string };

/**
 * Sayılar ayrı ayrı yazılır; uyum = alınan / (alınan + kaçırılan + atlanan), dozu yoksa
 * `null`. Erken ve geç, alınan dozların içindedir (ADR-035).
 */
export type ReportCounts = {
  taken: number;
  missed: number;
  skipped: number;
  early: number;
  late: number;
  adherence: number | null;
};

export type ReportMedication = {
  id: string;
  name: string;
  dose: string;
  times: string[];
  mealTiming: MealTiming;
  /** Silinmiş ilaçta silinme anı (ISO). */
  deletedAt?: string;
  counts: ReportCounts;
};

export type ReportDoseEntry = {
  date: string;
  time: string;
  medicationName: string;
  /** Erken ve geç dozda onay anı (ISO) ve fark yazısı. */
  takenAt?: string;
  timingLabel?: string | null;
};

/** Doktor için uyum raporu; yalnızca kayıtların sayımıdır, yorum içermez (ADR-028). */
export type AdherenceReport = {
  patientName: string;
  period: ReportPeriod;
  createdAt: string;
  medications: ReportMedication[];
  total: ReportCounts;
  missed: ReportDoseEntry[];
  skipped: ReportDoseEntry[];
  early: ReportDoseEntry[];
  late: ReportDoseEntry[];
};
