import { MAX_FONT_SCALE } from './layout';

/** Ayarlar > Uygulama hakkında ve Yazı boyutu bilgi pencerelerinin metinleri. */
const PROJECT_NAME = 'İlaç Takip ve Aile Bilgilendirme Sistemi';
const DEVELOPER_NAME = 'Mustafa Bulut';

/** "Sürüm 1.0.0" satırıyla birlikte hakkında metni. */
export function aboutMessage(version: string) {
  return `${PROJECT_NAME}\nSürüm ${version}\nGeliştirici: ${DEVELOPER_NAME}`;
}

/** Büyüme sınırı `layout.ts`'ten gelir; sınır değişirse metin de değişir (ADR-046). */
export const TEXT_SIZE_MESSAGE = `Yazı boyutu telefonun ayarlarından değiştirilir. Uygulama bu ayara ${String(
  MAX_FONT_SCALE,
).replace('.', ',')} kata kadar uyar.`;
