import { textWidth } from '@/test-utils/font-metrics';

import {
  BUTTON_CHROME_WIDTH,
  BUTTON_ICON_WIDTH,
  CARD_INNER_WIDTH,
  maxFontScaleOf,
  MAX_SCALED_FONT_SIZE,
  LAB_GRID_MAX_FONT_SCALE,
  SIDE_BY_SIDE_MAX_FONT_SCALE,
} from '../layout';
import { MIN_SCREEN_WIDTH } from '../tabs';
import { FontSize, Spacing } from '../theme';

// Jest'te yazı çizilmez: genişlik Inter'in kendi ölçülerinden hesaplanır (tabs.test.ts gibi).
declare const __dirname: string;
const { join } = jest.requireActual<{ join(...parts: string[]): string }>('path');
const fs = jest.requireActual<{
  readdirSync(path: string, options: { withFileTypes: true }): Entry[];
  readFileSync(path: string, encoding: 'utf8'): string;
}>('fs');
type Entry = { name: string; isDirectory(): boolean };

const INTER_BOLD = join(
  __dirname,
  '../../../node_modules/@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf',
);
const SRC = join(__dirname, '../..');

function screenFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory())
      return entry.name === '__tests__' ? [] : screenFiles(join(dir, entry.name));
    return entry.name.endsWith('.tsx') ? [join(dir, entry.name)] : [];
  });
}

/** Ekranlardaki sabit Türkçe metinlerin kelimeleri (kod parçaları atlanır). */
function wordsOf(pattern: RegExp) {
  const words = new Set<string>();
  for (const file of [...screenFiles(join(SRC, 'app')), ...screenFiles(join(SRC, 'components'))]) {
    for (const match of fs.readFileSync(file, 'utf8').matchAll(pattern)) {
      for (const word of (match[1] ?? '').split(/\s+/)) {
        if (/^[\p{L}\p{N}…?.,:;!·()'’“”"/%-]+$/u.test(word) && /\p{L}/u.test(word)) words.add(word);
      }
    }
  }
  return [...words];
}

const LABELS = wordsOf(/\blabel="([^"]+)"/g);
const TEXTS = wordsOf(/>\s*([^<>{}\n]+?)\s*</g);
const widthAt = (word: string, size: number) => textWidth(INTER_BOLD, word, size);
const bodyMax = FontSize.body * maxFontScaleOf('body');

describe('yazı büyütme sınırı (kelime ortadan bölünmez)', () => {
  it('telefonun yazı boyu büyür ama hiçbir yazı büyütmeyle 30pt’yi geçmez; büyük yazılar büyümez', () => {
    expect(maxFontScaleOf('body')).toBeGreaterThan(1.5);
    for (const size of Object.keys(FontSize) as (keyof typeof FontSize)[]) {
      const scaled = FontSize[size] * maxFontScaleOf(size);
      expect(scaled).toBeLessThanOrEqual(Math.max(FontSize[size], MAX_SCALED_FONT_SIZE));
      expect(maxFontScaleOf(size)).toBeGreaterThanOrEqual(1);
    }
  });

  it('taramada yeterince metin bulunur', () => {
    expect(LABELS.length).toBeGreaterThan(50);
    expect(TEXTS.length).toBeGreaterThan(100);
  });

  it.each(LABELS.map((word) => [word]))(
    'düğme kelimesi "%s" en büyük boyda tam genişlikte düğmeye (ikonlu) sığar',
    (word) => {
      const room = CARD_INNER_WIDTH - BUTTON_CHROME_WIDTH - BUTTON_ICON_WIDTH;
      expect(widthAt(word, bodyMax)).toBeLessThanOrEqual(room);
    },
  );

  it.each(TEXTS.map((word) => [word]))(
    'metin kelimesi "%s" en büyük boyda kartın içine sığar',
    (word) => {
      expect(widthAt(word, bodyMax)).toBeLessThanOrEqual(CARD_INNER_WIDTH);
    },
  );
});

describe('Aile Paneli kişi kartı düğmeleri (D1)', () => {
  it('"İlaçları yönet" ile "Tahlilleri yönet" yan yana varsayılan boyda bile tek satıra sığmaz; bu yüzden alt alta', () => {
    const half = (CARD_INNER_WIDTH - Spacing.three) / 2 - BUTTON_CHROME_WIDTH;
    expect(widthAt('Tahlilleri yönet', FontSize.body)).toBeGreaterThan(half);
  });

  it('alt alta, tam genişlikte iki etiket en büyük boyda da tek satıra sığar', () => {
    const full = CARD_INNER_WIDTH - BUTTON_CHROME_WIDTH;
    for (const label of ['İlaçları yönet', 'Tahlilleri yönet']) {
      expect(widthAt(label, FontSize.body * SIDE_BY_SIDE_MAX_FONT_SCALE)).toBeLessThanOrEqual(full);
    }
  });

  it('eski üç düğmeli satır kelimeyi bölüyordu (ölçünün doğruluğu)', () => {
    const third = (CARD_INNER_WIDTH - 2 * Spacing.three) / 3 - BUTTON_CHROME_WIDTH;
    expect(widthAt('İlaç', FontSize.body) + BUTTON_ICON_WIDTH).toBeGreaterThan(third);
  });
});

describe('Tahlillerim ızgarası (iki sütun)', () => {
  const column = (MIN_SCREEN_WIDTH - 2 * Spacing.screen - Spacing.three) / 2 - 2 * Spacing.three;

  it('Standart: iki sütunda kalınan en büyük ölçekte kart yazıları sütuna sığar', () => {
    for (const word of ['Gönderilmedi', 'sayfa', 'Aralık']) {
      expect(widthAt(word, FontSize.small * LAB_GRID_MAX_FONT_SCALE)).toBeLessThanOrEqual(column);
    }
  });

  it('Sade: 20pt yazı varsayılan boyda bile iki sütuna sığmaz (bu yüzden tek sütun)', () => {
    expect(widthAt('Gönderilmedi', FontSize.large)).toBeGreaterThan(column);
  });
});
