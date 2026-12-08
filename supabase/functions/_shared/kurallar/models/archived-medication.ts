// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/archived-medication.ts
import type { DoseLog } from './dose-log.ts';
import type { Medication } from './medication.ts';

/** Silinmiş ilaç: son hâli ve silinme anı (`medicationArchive` anahtarı, ADR-036). */
export type ArchivedMedication = Medication & { deletedAt: string };

/** Arşivden önce silinmiş, kaydı kalmamış ilacın Geçmiş'teki adı. */
const DELETED_MEDICATION_NAME = 'Silinmiş ilaç';

/**
 * Arşivdeki ilacı geçmiş hesabına uygun hâle getirir: son planı silinme anında biten eski
 * plan olur, geçerli planın saati kalmaz. Böylece doz hesabı değişmeden silinme anına
 * kadarki dozları üretir, sonrasını üretmez.
 */
function historicalOf(archived: ArchivedMedication): Medication {
  const { times, schedule, duration, startDate, deletedAt } = archived;
  return {
    ...archived,
    pastPlans: [...archived.pastPlans, { times, schedule, duration, startDate, until: deletedAt }],
    times: [],
    // Fotoğraf dosyası silmede kaldırıldı; ikon gösterilir.
    photoFile: '',
    photoPath: '',
  };
}

/** Ekrandaki ad: silinmiş ilaçta "(silindi)" eklenir. */
export function displayNameOf(medication: Pick<Medication, 'name' | 'deletedAt'>) {
  return medication.deletedAt ? `${medication.name} (silindi)` : medication.name;
}

/**
 * Planı bilinmeyen, sahipsiz doz kayıtları için yer tutucu ilaç. Saati olmadığı için
 * yalnızca kayıtlı (alınan) dozlar görünür; kaçırılan hesaplanamaz.
 */
function placeholderOf(medicationId: string, firstLog: DoseLog): Medication {
  return {
    id: medicationId,
    name: DELETED_MEDICATION_NAME,
    reminder: 'general',
    // Adı zaten silindiğini söyler; "(silindi)" eklenmez.
    dose: '',
    photoFile: '',
    photoPath: '',
    stock: 0,
    createdAt: firstLog.takenAt,
    updatedAt: firstLog.takenAt,
    form: 'other',
    amount: 1,
    unit: '',
    location: '',
    mealTiming: 'any',
    lowStockThreshold: null,
    markedLow: false,
    times: [],
    schedule: { kind: 'daily' },
    duration: { kind: 'continuous' },
    startDate: firstLog.date,
    pastPlans: [],
  };
}

/**
 * Geçmiş ve rapor için silinmiş ilaçlar: arşivdekiler ve arşiv yokken silinmiş ilaçların
 * sahipsiz kayıtları. Listede hâlâ olan ilaçlar tekrar eklenmez.
 */
export function historicalMedications(
  active: Medication[],
  archived: ArchivedMedication[],
  doseLogs: DoseLog[],
): Medication[] {
  const known = new Set(active.map((medication) => medication.id));
  const result: Medication[] = [];
  for (const medication of archived) {
    if (known.has(medication.id)) continue;
    known.add(medication.id);
    result.push(historicalOf(medication));
  }
  for (const log of doseLogs) {
    if (known.has(log.medicationId)) continue;
    known.add(log.medicationId);
    result.push(placeholderOf(log.medicationId, log));
  }
  return result;
}
