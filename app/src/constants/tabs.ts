import { FontSize } from './theme';

/**
 * Alt menü (ADR-007, 5. parçada güncellendi): günlük kullanılan dört ekran. Yazı ve
 * dokunma alanı kuralları `constants/__tests__/tabs.test.ts` ile denetlenir; yazı genişliği
 * gerçek Inter Bold fontundan ölçülür.
 */
export const TABS = [
  { name: 'index', title: 'Bugün', icon: 'home' },
  { name: 'ilaclarim', title: 'İlaçlarım', icon: 'pills' },
  { name: 'gecmis', title: 'Geçmiş', icon: 'history' },
  { name: 'tahlillerim', title: 'Tahlillerim', icon: 'labs' },
] as const;

/** Desteklenen en dar telefon genişliği (pt); Android'de yaygın en küçük boy 360dp. */
export const MIN_SCREEN_WIDTH = 360;

export const TAB_BAR = {
  height: 80,
  labelSize: FontSize.small,
  // Dört sekmede "Tahlillerim" (82 pt) 90 pt'lik yere ancak yatay boşluksuz sığar.
  itemPaddingHorizontal: 0,
  allowFontScaling: false,
} as const;
