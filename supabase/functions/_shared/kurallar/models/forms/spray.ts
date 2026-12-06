// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/forms/spray.ts
import { MedicationForm } from './medication-form.ts';

/** Stok adet yerine kutudaki puf sayısıyla izlenir. */
export class Spray extends MedicationForm {
  readonly kind = 'spray';
  readonly label = 'Sprey';

  doseUnits() {
    return ['puf'];
  }

  confirmLabel() {
    return 'Kullandım';
  }

  confirmedMessage() {
    return 'Kullandınız, teşekkürler!';
  }

  alreadyConfirmedMessage() {
    return 'Bu doz kullanıldı';
  }

  override amountRange() {
    return { min: 1, max: 10, step: 1 };
  }
}
