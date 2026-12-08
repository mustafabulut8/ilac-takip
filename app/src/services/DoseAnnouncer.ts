import { doseAlertOf, type Medication, type ReminderSettings, type SpeechLanguage } from '@/models';
import { doseAnnouncement, doseSpeech } from '@/utils/dose-announcement';
import { logger } from '@/utils/logger';

/** Metni sesli okuyan taraf (gerçeği: SpeechService, expo-speech); testte sahtesi verilir. */
/** Okunan ilaç bilgileri. */
type SpokenMedication = Pick<Medication, 'name' | 'dose' | 'mealTiming'>;

export interface Speaker {
  speak(text: string, language: SpeechLanguage): void;
}

/**
 * Dozu seçilen dilde sesli okur (ADR-039, ADR-045). İki yol: uygulama açıkken gelen
 * bildirim ("Uygulama açıkken sesli okuma" açıksa; ilaç ya da genel ayar sessiz veya
 * kapalıysa okumaz) ve "Dinle" düğmesi (her zaman, kayıtlı dilde). Hata fırlatmaz.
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
      const settings = await this.settings();
      const alert = doseAlertOf(settings, medication.reminder);
      if (!settings.speakWhenOpen || alert === 'silent' || alert === 'off') return;
      this.speaker.speak(
        doseAnnouncement(medication, target.time, settings.language),
        settings.language,
      );
    } catch (error) {
      logger.warn('Doz sesli okunamadı:', error);
    }
  }

  /**
   * "Dinle": ilacın adı, dozu, aç/tok bilgisi ve saati. Her basışta baştan okunur (konuşan
   * taraf önceki okumayı durdurur). Ayar okunamazsa Türkçe okunur.
   */
  async readAloud(medication: SpokenMedication, time: string): Promise<void> {
    const language = await this.languageForReading();
    try {
      this.speaker.speak(doseSpeech(medication, time, language), language);
    } catch (error) {
      logger.warn('Doz sesli okunamadı:', error);
    }
  }

  private async languageForReading(): Promise<SpeechLanguage> {
    try {
      return (await this.settings()).language;
    } catch (error) {
      logger.warn('Bildirim dili okunamadı; Türkçe okunuyor:', error);
      return 'tr';
    }
  }
}
