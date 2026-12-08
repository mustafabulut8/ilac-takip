import { z } from 'zod';

import { REMINDER_ALERTS, type ReminderAlert } from '@/models';

/** Aile panelinin yakının telefonundan bildiği: hatırlatma kapsamı ve genel uyarı ayarı. */
export type DeviceStatus = {
  remindersUntil: string | null;
  /** Eski uygulama yazmadıysa `null` (ADR-045). */
  reminderAlert: ReminderAlert | null;
};

// Modül yüklenirken başka modülün sabitine dokunmamak için ilk kullanımda kurulur.
const rowSchema = z.lazy(() =>
  z.object({
    reminders_until: z.string().nullable().catch(null),
    reminder_mode: z.enum(REMINDER_ALERTS).nullable().catch(null),
  }),
);

/** `device_status` satırı; satır yoksa ya da değerler bilinmiyorsa alanlar boş. */
export function parseDeviceStatusRow(row: unknown): DeviceStatus {
  const parsed = rowSchema.safeParse(row ?? {});
  if (!parsed.success) return { remindersUntil: null, reminderAlert: null };
  return {
    remindersUntil: parsed.data.reminders_until ?? null,
    reminderAlert: parsed.data.reminder_mode ?? null,
  };
}
