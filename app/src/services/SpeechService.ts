import * as Speech from 'expo-speech';

import type { SpeechLanguage } from '@/models';

import type { Speaker } from './DoseAnnouncer';

const LOCALES: Record<SpeechLanguage, string> = { tr: 'tr-TR', en: 'en-US' };

/**
 * expo-speech adaptörü. Önceki okuma durdurulur; art arda gelen iki bildirim üst üste
 * okunmaz. iOS sessiz moddayken okumaz (ADR-039).
 */
export class SpeechService implements Speaker {
  speak(text: string, language: SpeechLanguage) {
    Speech.stop();
    Speech.speak(text, { language: LOCALES[language] });
  }
}
