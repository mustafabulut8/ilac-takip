// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/forms/drops.ts
import { UncountableForm } from './medication-form.ts';

export class Drops extends UncountableForm {
  readonly kind = 'drops';
  readonly label = 'Damla';

  doseUnits() {
    return ['damla'];
  }

  confirmLabel() {
    return 'Damlattım';
  }

  confirmedMessage() {
    return 'Damlattınız, teşekkürler!';
  }

  alreadyConfirmedMessage() {
    return 'Bu doz damlatıldı';
  }

  override locations() {
    return ['Sağ göz', 'Sol göz', 'İki göz', 'Kulak', 'Burun'];
  }
}
