import { NOTIFICATION_SOUND_FILES } from '@/models';

import appJson from '../../app.json';

// Projede Node tipleri yok; testin kullandığı iki fonksiyonun tipi burada.
declare const __dirname: string;
const { readFileSync } = jest.requireActual<{ readFileSync(path: string): Uint8Array }>('fs');
const { join } = jest.requireActual<{ join(...parts: string[]): string }>('path');

const ROOT = join(__dirname, '..', '..');
const MAX_SECONDS = 30;

/** WAV başlığı: biçim, kanal, örnekleme hızı, bit derinliği ve süre. */
function wavInfo(path: string) {
  const bytes = readFileSync(path);
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (offset: number) => String.fromCharCode(...bytes.subarray(offset, offset + 4));
  expect(tag(0)).toBe('RIFF');
  expect(tag(8)).toBe('WAVE');
  let offset = 12;
  let format = { audioFormat: 0, channels: 0, sampleRate: 0, byteRate: 0, bits: 0 };
  let dataBytes = 0;
  while (offset + 8 <= bytes.length) {
    const id = tag(offset);
    const size = view.getUint32(offset + 4, true);
    if (id === 'fmt ') {
      format = {
        audioFormat: view.getUint16(offset + 8, true),
        channels: view.getUint16(offset + 10, true),
        sampleRate: view.getUint32(offset + 12, true),
        byteRate: view.getUint32(offset + 16, true),
        bits: view.getUint16(offset + 22, true),
      };
    }
    if (id === 'data') dataBytes = size;
    offset += 8 + size + (size % 2);
  }
  return { ...format, seconds: dataBytes / format.byteRate };
}

describe('bildirim sesleri (ADR-039)', () => {
  const plugin = appJson.expo.plugins.find(
    (entry) => Array.isArray(entry) && entry[0] === 'expo-notifications',
  ) as [string, { sounds?: string[] }];

  it('her ses expo-notifications eklentisiyle uygulamaya gömülür', () => {
    expect(plugin[1].sounds).toEqual(
      Object.values(NOTIFICATION_SOUND_FILES).map((file) => `./assets/sounds/${file}`),
    );
  });

  it.each(Object.values(NOTIFICATION_SOUND_FILES))(
    '%s: Android kaynak adına uygun; mono, 44,1 kHz, 16 bit PCM, 30 saniyeden kısa',
    (file) => {
      expect(file).toMatch(/^[a-z0-9_]+\.wav$/);
      const info = wavInfo(join(ROOT, 'assets', 'sounds', file));
      expect(info).toMatchObject({ audioFormat: 1, channels: 1, sampleRate: 44100, bits: 16 });
      expect(info.seconds).toBeGreaterThan(0);
      expect(info.seconds).toBeLessThan(MAX_SECONDS);
    },
  );
});
