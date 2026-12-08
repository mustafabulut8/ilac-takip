import { doseAlertOf, type Medication, type ReminderSettings, type SpeechLanguage } from '@/models';
import { logger } from '@/utils/logger';

import type { ReminderContext } from './ports';
import type { DeliveredAlert, PlanOptions } from './ReminderPlanner';

/**
 * Hatırlatma planının telefondan okunan girdileri: doz kayıtları ve ayar (ADR-031, ADR-045).
 * Okunamazsa güvenli yedek döner; bildirim kurmak durmaz. `context` yoksa (aile telefonu)
 * plan kayıtsız, normal sesle kurulur.
 */
export class ReminderInputs {
  private readonly context?: ReminderContext;

  constructor(context?: ReminderContext) {
    this.context = context;
  }

  /** Plan seçenekleri ve sesli uyarının dili. */
  async plan(): Promise<{ options: PlanOptions | undefined; language: SpeechLanguage }> {
    if (!this.context) return { options: undefined, language: 'tr' };
    try {
      const [doseLogs, { secondReminder, alert, language }] = await Promise.all([
        this.context.doseLogs(),
        this.context.settings(),
      ]);
      return { options: { doseLogs, secondReminder, alert }, language };
    } catch (error) {
      logger.warn('Doz kayıtları veya ayarlar okunamadı; ikinci hatırlatma kurulmadı:', error);
      return { options: undefined, language: 'tr' };
    }
  }

  /** Ayar; bilinmiyorsa (aile telefonu, okuma hatası) `null`. */
  async settings(): Promise<ReminderSettings | null> {
    if (!this.context) return null;
    try {
      return await this.context.settings();
    } catch (error) {
      logger.warn('Bildirim ayarı okunamadı; normal bildirim sesi kullanıldı:', error);
      return null;
    }
  }

  /**
   * Erteleme ve testte ilacın uyarısı. Kullanıcı ertelemeyi kendisi istediği için
   * hatırlatması kapalı ilaçta da normal sesle gelir.
   */
  async alertFor(medication: Medication): Promise<DeliveredAlert> {
    const settings = await this.settings();
    if (!settings) return 'sound';
    const alert = doseAlertOf(settings, medication.reminder);
    return alert === 'off' ? 'sound' : alert;
  }
}
