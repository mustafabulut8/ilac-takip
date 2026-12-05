// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/forms/other.ts
import { type DoseInput, UncountableForm } from './medication-form.ts';

export class Other extends UncountableForm {
  readonly kind = 'other';
  readonly label = 'Diğer';

  doseUnits() {
    return [''];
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

  override hasFreeTextDose() {
    return true;
  }

  override formatDose({ text }: DoseInput) {
    return text.trim();
  }
}
