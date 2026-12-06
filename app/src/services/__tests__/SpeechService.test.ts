import * as Speech from 'expo-speech';

import { SpeechService } from '../SpeechService';

jest.mock('expo-speech', () => ({ speak: jest.fn(), stop: jest.fn() }));

describe('SpeechService (expo-speech adaptörü)', () => {
  it('önceki okumayı durdurur ve seçilen dilin yerel ayarıyla okur', () => {
    const speech = new SpeechService();
    speech.speak('İlaç vakti.', 'tr');
    speech.speak('Medicine time.', 'en');
    expect(Speech.stop).toHaveBeenCalledTimes(2);
    expect(jest.mocked(Speech.speak).mock.calls).toEqual([
      ['İlaç vakti.', { language: 'tr-TR' }],
      ['Medicine time.', { language: 'en-US' }],
    ]);
  });
});
