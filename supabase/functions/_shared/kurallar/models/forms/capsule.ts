// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/forms/capsule.ts
import { MedicationForm } from './medication-form.ts';

export class Capsule extends MedicationForm {
  readonly kind = 'capsule';
  readonly label = 'Kapsül';

  doseUnits() {
    return ['adet'];
  }

  confirmLabel() {
    return 'Aldım';
  }

  confirmedMessage() {
    return 'Aldınız, teşekkürler!';
  }

  alreadyConfirmedMessage() {
    return 'Bu doz alındı';
  }

  override amountRange() {
    return { min: 1, max: 10, step: 1 };
  }

  override presetAmounts() {
    return [1, 2];
  }
}
