import { doseLogIdOf, getMedicationForm, isSkipped, type DoseLog, type Medication } from '@/models';
import { logger } from '@/utils/logger';

import type { DoseCalculator } from './DoseCalculator';
import type { Clock, DoseReminders } from './ports';
import type { DoseLogRepository } from './repositories';

/** Doz onayından sonra kaydedilen yeni durum. */
export type DoseState = {
  medications: Medication[];
  doseLogs: DoseLog[];
};

/**
 * Doz kararları: onay, atlama ve geri alma. Kaydı yazar, stoğu ilacın formuna göre düşürür
 * veya geri ekler, ertelenmiş bildirimi kaldırır. Durumun hesabı DoseCalculator'dadır.
 */
export class DoseService {
  private readonly doseLogs: DoseLogRepository;
  private readonly reminders: DoseReminders;
  private readonly doses: DoseCalculator;
  private readonly now: Clock;

  constructor(
    doseLogs: DoseLogRepository,
    reminders: DoseReminders,
    doses: DoseCalculator,
    now: Clock,
  ) {
    this.doseLogs = doseLogs;
    this.reminders = reminders;
    this.doses = doses;
    this.now = now;
  }

  /**
   * Dozu onaylar, stoğu ilacın formuna göre düşürür ve ikisini birlikte kaydeder.
   * Doz zaten onaylıysa veya ilaç yoksa hiçbir şey yazılmaz ve `null` döner.
   */
  confirmDose(state: DoseState, medicationId: string, date: string, time: string) {
    return this.decide(state, medicationId, date, time, 'taken');
  }

  /**
   * "Bu dozu atla" (ADR-032): kayıt `status: 'skipped'` ile yazılır, stok değişmez.
   * Doz zaten kayıtlıysa (alındı veya atlandı) hiçbir şey yazılmaz ve `null` döner.
   */
  skipDose(state: DoseState, medicationId: string, date: string, time: string) {
    return this.decide(state, medicationId, date, time, 'skipped');
  }

  /**
   * "Geri al" (ADR-030): kayıt silinir; alınmış dozun stoğu formun kuralıyla geri eklenir.
   * Kayıt yoksa (iki kez basıldı) veya ilacı silinmişse hiçbir şey yazılmaz, `null` döner.
   */
  async undoDose(state: DoseState, logId: string): Promise<DoseState | null> {
    const log = state.doseLogs.find((item) => item.id === logId);
    const medication = log && state.medications.find((item) => item.id === log.medicationId);
    if (!log || !medication) return null;

    const updated = isSkipped(log) ? medication : this.withStockAfterUndo(medication);
    await this.doseLogs.removeDose(log, updated);
    const next: DoseState = {
      doseLogs: state.doseLogs.filter((item) => item.id !== logId),
      medications: state.medications.map((item) => (item.id === medication.id ? updated : item)),
    };
    this.resyncReminders(next.medications);
    return next;
  }

  private async decide(
    state: DoseState,
    medicationId: string,
    date: string,
    time: string,
    decision: 'taken' | 'skipped',
  ): Promise<DoseState | null> {
    const medication = state.medications.find((item) => item.id === medicationId);
    if (!medication || this.doses.isTaken(state.doseLogs, medicationId, date, time)) return null;

    const log: DoseLog = {
      id: doseLogIdOf(medicationId, date, time),
      medicationId,
      date,
      time,
      takenAt: this.now().toISOString(),
      ...(decision === 'skipped' && { status: 'skipped' as const }),
    };
    const updated = decision === 'taken' ? this.withStockAfterDose(medication) : medication;
    await this.doseLogs.recordDose(log, updated);
    const next: DoseState = {
      doseLogs: [...state.doseLogs, log],
      medications: state.medications.map((item) => (item.id === medicationId ? updated : item)),
    };
    // Kayıt yazıldı; ertelenmiş bildirim kaldırılamazsa bu kararı bozmaz.
    this.reminders.cancelSnooze(medicationId, date, time).catch((error) => {
      logger.warn('Ertelenmiş bildirim kaldırılamadı:', error);
    });
    this.resyncReminders(next.medications);
    return next;
  }

  /** Kayıt yazıldı; hatırlatmalar kurulamazsa bu kararı bozmaz (sonraki açılışta kurulur). */
  private resyncReminders(medications: Medication[]) {
    this.reminders.sync(medications).catch((error) => {
      logger.warn('Hatırlatmalar yeniden kurulamadı:', error);
    });
  }

  private withStockAfterDose(medication: Medication): Medication {
    // Çok biçimlilik: tablet doz kadar azalır, şurup/krem gibi formlar adet düşürmez.
    const form = getMedicationForm(medication.form);
    const stock = form.stockAfterDose(medication.stock, medication.amount);
    return { ...medication, stock };
  }

  private withStockAfterUndo(medication: Medication): Medication {
    const form = getMedicationForm(medication.form);
    return { ...medication, stock: form.stockAfterUndo(medication.stock, medication.amount) };
  }
}
