// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/dose-log.ts
/** Telefonda `doseLogs` anahtarında saklanan, alınmış doz kaydı. Alan adları değiştirilmemeli. */
export type DoseLog = {
  /** `${medicationId}_${date}_${time}`: aynı doz iki kez kaydedilemez. */
  id: string;
  medicationId: string;
  /** YYYY-MM-DD */
  date: string;
  /** HH:mm */
  time: string;
  /** Onay anı; atlanan dozda atlama kararının anı. */
  takenAt: string;
  /** Yalnızca atlanan dozda: 'skipped' (ADR-032). Yoksa doz alınmıştır; eski kayıtlarda yoktur. */
  status?: 'skipped';
};

/** Atlanan doz kaydı mı? */
export function isSkipped(log: Pick<DoseLog, 'status'>) {
  return log.status === 'skipped';
}

/** Belirleyici kimlik: aynı doz iki kez kaydedilemez, stok iki kez düşmez. */
export function doseLogIdOf(medicationId: string, date: string, time: string) {
  return `${medicationId}_${date}_${time}`;
}
