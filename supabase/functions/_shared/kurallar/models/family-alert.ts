// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/models/family-alert.ts
/**
 * Aileye bildirilen doz olayı (ADR-033). Değerler veritabanındaki `family_alerts.kind` ile
 * aynıdır. Erken (30 dk–2 sa) ve 2 saate kadar geç alınan doz olay değildir; yalnızca
 * Geçmiş'te ve panelde etiket olarak görünür. Atlanan doz (`skipped`) bilgi niteliğindedir:
 * yalnızca panelde gri kart, e-posta yok (ADR-040).
 */
export type FamilyAlertKind = 'missed' | 'very_early' | 'late_over_2h' | 'skipped';

/** Olayın metne dökülen bilgileri. */
export type FamilyAlertFacts = {
  kind: FamilyAlertKind;
  medicationName: string;
  /** Dozun gerçek anı (ISO). */
  scheduledAt: string;
  /** Alınmış dozda onay anı (ISO); kaçırılan ve atlananda yok. */
  takenAt: string | null;
};

/** Aile Paneli'ndeki "Son uyarılar" satırı (kendi panel teslimatı ve olay). */
export type FamilyAlertNotice = FamilyAlertFacts & {
  /** `alert_deliveries.id`; "Gördüm" bunu işaretler. */
  deliveryId: string;
  patientId: string;
  doseId: string;
  /** Uyarının panele düştüğü an (ISO). */
  sentAt: string;
};
