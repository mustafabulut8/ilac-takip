// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/domain/server-rules.ts
/**
 * Sunucu görevinin (Edge Function `aile-bildirimi`) kullandığı kurallar. Tek kaynak budur:
 * `npm run paylas` bu dosyanın import ağacını `supabase/functions/_shared/kurallar/`
 * altına kopyalar, `npm run kontrol` kopyanın güncel olduğunu denetler (ADR-033).
 * Buraya yalnızca saf kod girer (React, Expo, Supabase yok; dış paket olarak yalnızca zod).
 */
export { AlertDispatcher, EmailChannel, PanelChannel } from '../services/AlertDispatcher.ts';
export type {
  AlertChannel,
  AlertToSend,
  Delivery,
  EmailSender,
  Recipient,
} from '../services/AlertDispatcher.ts';
export { DoseAlertDetector } from '../services/DoseAlertDetector.ts';
export type { DoseAlert } from '../services/DoseAlertDetector.ts';
export { parseDoseLogRow } from '../validation/dose-log-rows.ts';
export { parseMedicationRow } from '../validation/medication-rows.ts';
