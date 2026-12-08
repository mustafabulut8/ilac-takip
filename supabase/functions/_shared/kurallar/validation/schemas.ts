// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/validation/schemas.ts
import { z } from 'npm:zod@^4.6.7';

// Tanım dosyalarından; toplama dosyası (@/models) yükleme sırasına bağımlı olmasın (v0.6.1).
import { LAB_KINDS, type LabKind } from '../models/lab-result.ts';
import { USER_ROLES, type UserRole } from '../models/profile.ts';
import { MEDICATION_REMINDERS } from '../models/reminder-settings.ts';
import { MEAL_TIMING_LABELS, type MealTiming } from '../models/schedule.ts';
import { parseDate } from '../utils/date.ts';

/**
 * Uygulamanın tek doğrulama sözlüğü (zod). Her kural yalnızca burada tanımlanır.
 * Formlar (`medication-input`, `auth-input`) Türkçe alan mesajı için bu şemaları sorar;
 * cihazdan ve sunucudan okunan kayıtlar (`stored-records`, `profile-records`) aynı
 * şemalardan kurulur. Böylece "geçerli saat" gibi bir kural iki yerde ayrı yazılmaz.
 */

/** "08:05" biçiminde saat (00:00–23:59). */
export const timeSchema = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

/** Haftanın günü: 0 = Pazar … 6 = Cumartesi (`Date.getDay`). */
export const weekdaySchema = z.number().int().min(0).max(6);

// Başka modülden sabit okuyan şemalar `z.lazy` ile ilk kullanımda kurulur; modül yüklenirken
// sabit henüz `undefined` olsa da uygulama çökmez (v0.6.1).
export const userRoleSchema = z.lazy(() => z.enum(USER_ROLES as [UserRole, ...UserRole[]]));

export const mealTimingSchema = z.lazy(() =>
  z.enum(Object.keys(MEAL_TIMING_LABELS) as [MealTiming, ...MealTiming[]]),
);

/** İlaç başına hatırlatma (ADR-045). */
export const medicationReminderSchema = z.lazy(() => z.enum(MEDICATION_REMINDERS));

export const labKindSchema = z.lazy(() => z.enum(LAB_KINDS as unknown as [LabKind, ...LabKind[]]));

/** Takvimde var olan gün, "2026-12-06" biçiminde. */
export const dayTextSchema = z.string().refine((value) => parseDate(value) !== null);

/** `Date.parse`'in okuyabildiği an (ISO metni). */
export const instantSchema = z.string().refine((value) => !Number.isNaN(Date.parse(value)));

export const nonEmptyTextSchema = z.string().min(1);

/** Boşluksuz, @ ve alan adı içeren e-posta (sunucu ayrıca denetler). */
export const emailSchema = z.string().regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);

/** Şema geçiyor mu? Formlarda tip daraltma için. */
export function matches<T>(schema: z.ZodType<T>, value: unknown): value is T {
  return schema.safeParse(value).success;
}

/** zod hatasını kayda yazılacak kısa metne çevirir (alan yolu ve sorun). */
export function describeIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => `${issue.path.join('.') || '(kayıt)'}: ${issue.message}`)
    .join('; ');
}
