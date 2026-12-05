import type { Medication, ReminderSettings, SpeechLanguage } from '@/models';
import { doseAnnouncement } from '@/utils/dose-announcement';
import { logger } from '@/utils/logger';

/** Metni sesli okuyan taraf (gerçeği: SpeechService, expo-speech); testte sahtesi verilir. */
export interface Speaker {
  speak(text: string, language: SpeechLanguage): void;
}

/**
 * Uygulama açıkken gelen doz bildirimini seçilen dilde okur: ilacın adı, dozu ve aç/tok
 * bilgisi (ADR-039). "Standart ses" seçiliyse okumaz. Okuma yardımcıdır; hata fırlatmaz.
 */
export class DoseAnnouncer {
  private readonly speaker: Speaker;
  private readonly settings: () => Promise<ReminderSettings>;

  constructor(speaker: Speaker, settings: () => Promise<ReminderSettings>) {
    this.speaker = speaker;
    this.settings = settings;
  }

  async announce(
    target: { medicationId: string; time: string },
    medications: Medication[],
  ): Promise<void> {
    const medication = medications.find((item) => item.id === target.medicationId);
    if (!medication) return;
    try {
      const { sound } = await this.settings();
      if (sound === 'default') return;
      this.speaker.speak(doseAnnouncement(medication, sound), sound);
    } catch (error) {
      logger.warn('Doz sesli okunamadı:', error);
    }
  }
}
