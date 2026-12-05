// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/dose-timing.ts
import { formatMinutes } from '../utils/time.ts';

/**
 * Alınan dozun zamanlaması (ADR-030). Saklanmaz; onay anı ile dozun saati karşılaştırılarak
 * her seferinde hesaplanır. Tıbbi yorum değildir, yalnızca iki saatin farkıdır (ADR-028).
 */
type DoseTimingKind = 'zamaninda' | 'erken' | 'cok-erken' | 'gec';

export type DoseTiming = {
  kind: DoseTimingKind;
  /** Onay anı − doz saati, milisaniye (önce eksi, sonra artı). */
  offsetMs: number;
};

const MINUTE_MS = 60 * 1000;
/** Bu kadar önce ve sonra zamanında sayılır; aynı süre geçince doz kaçırılmış olur. */
export const ON_TIME_WINDOW_MS = 30 * MINUTE_MS;
/** Bundan daha önce alınan doz çok erkendir; bundan daha geç alınan doz aileye bildirilir. */
const FAR_MS = 2 * 60 * MINUTE_MS;

export function doseTimingOf(scheduledAt: Date, takenAt: Date): DoseTiming {
  const offsetMs = takenAt.getTime() - scheduledAt.getTime();
  if (Math.abs(offsetMs) <= ON_TIME_WINDOW_MS) return { kind: 'zamaninda', offsetMs };
  if (offsetMs > 0) return { kind: 'gec', offsetMs };
  return { kind: offsetMs < -FAR_MS ? 'cok-erken' : 'erken', offsetMs };
}

/** 2 saatten fazla geç alınan doz (aileye bildirilir). */
export function isLateOverTwoHours(timing: DoseTiming) {
  return timing.offsetMs > FAR_MS;
}

const LABELS: Record<Exclude<DoseTimingKind, 'zamaninda'>, string> = {
  erken: 'Erken alındı',
  'cok-erken': 'Çok erken alındı',
  gec: 'Geç alındı',
};

/** Dozun zamanlama yazısı; zamanlaması yoksa veya zamanında alındıysa `null`. */
export function doseTimingLabel(dose: { timing?: DoseTiming }): string | null {
  return dose.timing ? timingLabelOf(dose.timing) : null;
}

/** "Erken alındı · 1 saat 10 dakika önce"; zamanında alınan dozda `null`. */
export function timingLabelOf(timing: DoseTiming): string | null {
  if (timing.kind === 'zamaninda') return null;
  const minutes = Math.floor(Math.abs(timing.offsetMs) / MINUTE_MS);
  const direction = timing.offsetMs < 0 ? 'önce' : 'sonra';
  return `${LABELS[timing.kind]} · ${formatMinutes(minutes)} ${direction}`;
}
