// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/forms/index.ts
import { Capsule } from './capsule.ts';
import { Cream } from './cream.ts';
import { Drops } from './drops.ts';
import { Injection } from './injection.ts';
import { MedicationForm, type MedicationFormKind } from './medication-form.ts';
import { Other } from './other.ts';
import { Patch } from './patch.ts';
import { Sachet } from './sachet.ts';
import { Spray } from './spray.ts';
import { Syrup } from './syrup.ts';
import { Tablet } from './tablet.ts';

export {
  Capsule,
  Cream,
  Drops,
  Injection,
  MedicationForm,
  Other,
  Patch,
  Sachet,
  Spray,
  Syrup,
  Tablet,
  type MedicationFormKind,
};
export {
  formatAmount,
  formatNumber,
  DEFAULT_LOW_STOCK_THRESHOLD,
  UncountableForm,
  type DoseInput,
} from './medication-form.ts';

/** Formlar durumsuz olduğu için her türden tek örnek yeterli. Sıra, sihirbazdaki sıradır. */
const FORMS: Record<MedicationFormKind, MedicationForm> = {
  tablet: new Tablet(),
  capsule: new Capsule(),
  syrup: new Syrup(),
  drops: new Drops(),
  cream: new Cream(),
  spray: new Spray(),
  injection: new Injection(),
  sachet: new Sachet(),
  patch: new Patch(),
  other: new Other(),
};

export const DEFAULT_FORM_KIND: MedicationFormKind = 'tablet';

export function isMedicationFormKind(value: unknown): value is MedicationFormKind {
  return typeof value === 'string' && Object.hasOwn(FORMS, value);
}

/** Bilinmeyen veya eksik form Tablet sayılır; eski kayıtlarda form alanı yoktur. */
export function getMedicationForm(kind: unknown): MedicationForm {
  return isMedicationFormKind(kind) ? FORMS[kind] : FORMS[DEFAULT_FORM_KIND];
}

export function allMedicationForms(): MedicationForm[] {
  return Object.values(FORMS);
}
