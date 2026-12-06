// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/validation/dose-log-rows.ts
import { z } from 'npm:zod@^4.6.7';

import type { DoseLog } from '../models/index.ts';
import { logger } from '../utils/logger.ts';

import { describeIssues } from './schemas.ts';

const doseLogRowSchema = z.object({
  id: z.string(),
  medication_id: z.string(),
  scheduled_date: z.string(),
  scheduled_time: z.string(),
  taken_at: z.string().nullable(),
  status: z.enum(['taken', 'skipped']),
});

/**
 * Sunucudaki doz satırını telefondaki doz kaydına çevirir; atlanan doz `status: 'skipped'`
 * ile gelir (ADR-032). Kullanılamayan satır `null`; kayda yazılır.
 */
export function parseDoseLogRow(row: unknown): DoseLog | null {
  const result = doseLogRowSchema.safeParse(row);
  if (!result.success) {
    logger.warn(`Sunucudaki doz satırı okunamadı: ${describeIssues(result.error)}`);
    return null;
  }
  const { id, medication_id, scheduled_date, scheduled_time, taken_at, status } = result.data;
  return {
    id,
    medicationId: medication_id,
    date: scheduled_date,
    time: scheduled_time,
    takenAt: taken_at ?? '',
    ...(status === 'skipped' && { status }),
  };
}
