import { z } from 'zod';

import type { FamilyAlertNotice } from '@/models';
import { logger } from '@/utils/logger';

import { describeIssues } from './schemas';

/** `alert_deliveries` satırı ve iç içe gelen `family_alerts` olayı (PostgREST gömülü seçim). */
const rowSchema = z.object({
  id: z.string(),
  sent_at: z.string(),
  family_alerts: z.object({
    patient_id: z.string(),
    dose_id: z.string(),
    medication_name: z.string(),
    kind: z.enum(['missed', 'very_early', 'late_over_2h', 'skipped']),
    scheduled_at: z.string(),
    taken_at: z.string().nullable(),
  }),
});

/** Panel uyarısını uygulamanın alanlarına çevirir; kullanılamayan satır `null` (kayda yazılır). */
export function parseFamilyAlertRow(row: unknown): FamilyAlertNotice | null {
  const result = rowSchema.safeParse(row);
  if (!result.success) {
    logger.warn(`Aile uyarısı okunamadı: ${describeIssues(result.error)}`);
    return null;
  }
  const { id, sent_at, family_alerts: alert } = result.data;
  return {
    deliveryId: id,
    sentAt: sent_at,
    patientId: alert.patient_id,
    doseId: alert.dose_id,
    medicationName: alert.medication_name,
    kind: alert.kind,
    scheduledAt: alert.scheduled_at,
    takenAt: alert.taken_at,
  };
}
