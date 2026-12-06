// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/utils/family-alert-text.ts
import type { FamilyAlertFacts, FamilyAlertKind } from '../models/index.ts';

import { clockWithLocative, formatMinutes } from './time.ts';
import { clockWithDative, genitiveOf } from './turkish.ts';

/**
 * Aile uyarısının metni (ADR-028, ADR-034): olay düz cümleyle söylenir, tıbbi yorum ve
 * tavsiye yoktur. "Kaçırdı" denmez; sunucu yalnızca uygulamadaki kaydı bilir. Aynı cümle
 * e-postada ve Aile Paneli'nde kullanılır.
 */

/** Anı "HH:mm"e çeviren fonksiyon: e-postada hastanın saat dilimi, panelde telefonun saati. */
export type ClockFormat = (instant: Date) => string;

const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
/** Kaçırılma süresi; `ON_TIME_WINDOW_MS` ile aynı (30 dk). */
const MISSED_AFTER_MS = 30 * MINUTE_MS;

const TITLES: Record<FamilyAlertKind, string> = {
  missed: 'Doz işaretlenmedi',
  very_early: 'Doz çok erken alındı',
  late_over_2h: 'Doz geç alındı',
  skipped: 'Doz atlandı',
};

export function alertTitle(kind: FamilyAlertKind) {
  return TITLES[kind];
}

/** "Ayşe Yılmaz'ın 08:00 Metformin dozu 08:30'a kadar uygulamada işaretlenmedi." */
export function alertSentence(facts: FamilyAlertFacts, patientName: string, clock: ClockFormat) {
  const scheduled = new Date(facts.scheduledAt);
  if (facts.kind === 'skipped') {
    return `${patientName} ${clock(scheduled)} ${facts.medicationName} dozunu atladı.`;
  }
  const dose = `${genitiveOf(patientName)} ${clock(scheduled)} ${facts.medicationName} dozu`;
  if (facts.kind === 'missed' || !facts.takenAt) {
    const deadline = clock(new Date(scheduled.getTime() + MISSED_AFTER_MS));
    return `${dose} ${clockWithDative(deadline)} kadar uygulamada işaretlenmedi.`;
  }
  const taken = new Date(facts.takenAt);
  const minutes = Math.round(Math.abs(taken.getTime() - scheduled.getTime()) / MINUTE_MS);
  const side = facts.kind === 'very_early' ? 'önce' : 'sonra';
  return `${dose} ${clockWithLocative(clock(taken))} alındı olarak işaretlendi (doz saatinden ${formatMinutes(minutes)} ${side}).`;
}

/** Kaçırılan dozda telefonun son bağlantısı: yanlış alarm olasılığını aile görsün. */
function syncSentence(lastSyncedAt: string | null, now: Date, clock: ClockFormat) {
  if (!lastSyncedAt) return null;
  const last = new Date(lastSyncedAt);
  if (Number.isNaN(last.getTime())) return null;
  if (now.getTime() - last.getTime() > DAY_MS) {
    return 'Telefon 24 saatten uzun süredir internete bağlanmadı.';
  }
  return `Telefon en son ${clockWithLocative(clock(last))} bağlandı.`;
}

export type AlertEmailInput = {
  facts: FamilyAlertFacts;
  patientName: string;
  clock: ClockFormat;
  /** `device_status.last_synced_at`; bilinmiyorsa null. */
  lastSyncedAt: string | null;
  now: Date;
};

/** Aile üyesine giden e-postanın konusu ve düz metni. */
export function alertEmail({ facts, patientName, clock, lastSyncedAt, now }: AlertEmailInput) {
  const sync = facts.kind === 'missed' ? syncSentence(lastSyncedAt, now, clock) : null;
  const body = [alertSentence(facts, patientName, clock), sync].filter(Boolean).join(' ');
  return {
    subject: `İlaç hatırlatması: ${patientName}`,
    text: [
      'Merhaba,',
      '',
      body,
      '',
      "Bu bildirim uygulamadaki kayıtlara dayanır. Ayarlar > Bildirimler'den kapatabilirsiniz.",
    ].join('\n'),
  };
}
