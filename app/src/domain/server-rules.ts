/**
 * Sunucu görevinin (Edge Function `aile-bildirimi`) kullandığı kurallar. Tek kaynak budur:
 * `npm run paylas` bu dosyanın import ağacını `supabase/functions/_shared/kurallar/`
 * altına kopyalar, `npm run kontrol` kopyanın güncel olduğunu denetler (ADR-033).
 * Buraya yalnızca saf kod girer (React, Expo, Supabase yok; dış paket olarak yalnızca zod).
 */
export { DoseAlertDetector } from '@/services/DoseAlertDetector';
export type { DoseAlert, DoseAlertKind } from '@/services/DoseAlertDetector';
export { parseDoseLogRow } from '@/validation/dose-log-rows';
export { parseMedicationRow } from '@/validation/medication-rows';
