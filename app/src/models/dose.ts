import type { DoseTiming } from './dose-timing';
import type { Medication } from './medication';

/** Durum saklanmaz; kayıtlı doz onaylarından ve saatten hesaplanır. */
export type DoseStatus = 'bekliyor' | 'alindi' | 'kacirildi' | 'yarin' | 'atlandi';

export type Dose = {
  medication: Medication;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string;
  status: DoseStatus;
  /** Yalnızca alınmış dozda: onay anı (ISO). Atlanan dozda yoktur. */
  takenAt?: string;
  /** Yalnızca alınmış dozda: onay anının doz saatine göre zamanlaması (ADR-030). */
  timing?: DoseTiming;
};
