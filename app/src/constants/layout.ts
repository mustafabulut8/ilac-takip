import { MIN_SCREEN_WIDTH } from './tabs';
import { FontSize, Spacing } from './theme';

/**
 * Yazının sığıp sığmadığını hesaplamak için en dar telefondaki ölçüler (360pt). Ekranın ve
 * kartın iki yandaki boşluğu düşülür. Testler kelime genişliğini Inter'in kendi
 * ölçüleriyle bu değerlere göre denetler (`constants/__tests__/text-fit.test.ts`).
 */
export const CARD_INNER_WIDTH = MIN_SCREEN_WIDTH - 4 * Spacing.screen;

/** Düğmenin yazı dışındaki genişliği: iki yan boşluk ve 2pt çerçeve. */
export const BUTTON_CHROME_WIDTH = 2 * Spacing.three + 2 * 2;

/** Düğmedeki ikon ve yazıyla arasındaki boşluk. */
export const BUTTON_ICON_WIDTH = 22 + Spacing.two;

/**
 * Telefonun yazı boyu ayarıyla yazı en fazla bu kadar büyür (iOS'ta erişilebilirlik
 * boylarının ilki kadar). Daha büyüğünde en dar sütunda kelime ortadan bölünürdü.
 */
export const MAX_FONT_SCALE = 1.6;

/** Büyütmeyle hiçbir yazı bundan büyük olmaz; başlık boyundaki yazılar büyümez. */
export const MAX_SCALED_FONT_SIZE = FontSize.title;

/** Ekran başlıkları (geri düğmesiyle aynı satırda) en çok bu kadar büyür; her ekranda aynı. */
export const HEADER_TITLE_MAX_FONT_SCALE = 1.4;

/** Bu ölçeğe kadar iki düğme veya kart yan yana durur; üstünde alt alta geçer. */
export const SIDE_BY_SIDE_MAX_FONT_SCALE = 1.3;

/**
 * Tahlillerim ızgarası bu ölçeğe kadar iki sütun; kart sütunu düğmeden dardır. Sade modda
 * yazı zaten büyük (en küçüğü 20pt) olduğundan ızgara her zaman tek sütundur.
 */
export const LAB_GRID_MAX_FONT_SCALE = 1.1;

/** `AppText`'in `maxFontSizeMultiplier` değeri: yazı boyuna göre büyüme sınırı. */
export function maxFontScaleOf(size: keyof typeof FontSize) {
  return Math.max(1, Math.min(MAX_FONT_SCALE, MAX_SCALED_FONT_SIZE / FontSize[size]));
}
