import { textWidth } from '@/test-utils/font-metrics';

import { FontSize, MinTouchSize } from '../theme';
import { MIN_SCREEN_WIDTH, TAB_BAR, TABS } from '../tabs';

declare const __dirname: string;
const { join } = jest.requireActual<{ join(...parts: string[]): string }>('path');

const INTER_BOLD = join(
  __dirname,
  '../../../node_modules/@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf',
);

describe('alt menü (ADR-007, 5. parçada dört sekme)', () => {
  it('sıra: Bugün, İlaçlarım, Geçmiş, Tahlillerim', () => {
    expect(TABS.map((tab) => tab.title)).toEqual(['Bugün', 'İlaçlarım', 'Geçmiş', 'Tahlillerim']);
    expect(TABS.map((tab) => tab.name)).toEqual(['index', 'ilaclarim', 'gecmis', 'tahlillerim']);
  });

  it('her sekmenin dokunma alanı en az 48pt (en dar telefon 360pt)', () => {
    const width = MIN_SCREEN_WIDTH / TABS.length;
    expect(width).toBeGreaterThanOrEqual(MinTouchSize);
    expect(TAB_BAR.height).toBeGreaterThanOrEqual(MinTouchSize);
  });

  it('sekme yazısı en az 16pt ve büyütmeyle taşmaz', () => {
    expect(TAB_BAR.labelSize).toBe(FontSize.small);
    expect(TAB_BAR.labelSize).toBeGreaterThanOrEqual(16);
    expect(TAB_BAR.allowFontScaling).toBe(false);
  });

  it.each(TABS.map((tab) => [tab.title]))(
    '"%s" 16pt Inter Bold ile 360pt genişlikte kesilmeden sığar',
    (title) => {
      const room = MIN_SCREEN_WIDTH / TABS.length - 2 * TAB_BAR.itemPaddingHorizontal;
      expect(textWidth(INTER_BOLD, title, TAB_BAR.labelSize)).toBeLessThanOrEqual(room);
    },
  );
});
