/** Yüklemeden önce fotoğrafın uzun kenarı en fazla bu kadar piksel olur. */
export const MAX_PHOTO_SIDE = 1080;
/** JPEG kalitesi (0–1). */
export const PHOTO_QUALITY = 0.7;

/**
 * Tahlil sayfası (ADR-042): A4'teki küçük yazı insan gözüyle okunabilsin diye ilaç
 * fotoğrafından büyüktür. Uygulama yazıyı okumaz (ADR-028).
 */
export const LAB_PHOTO = { maxSide: 2048, quality: 0.75 } as const;
/** Izgaradaki küçük resim; asıl dosya indirilmeden gösterilir. */
export const LAB_THUMB = { maxSide: 320, quality: 0.6 } as const;

/** Küçültme ölçüsü: uzun kenar `maxSide`'a iner, oran korunur; küçükse `null`. */
export function resizeFor(size: { width: number; height: number }, maxSide = MAX_PHOTO_SIDE) {
  if (Math.max(size.width, size.height) <= maxSide) return null;
  return size.width >= size.height ? { width: maxSide } : { height: maxSide };
}

/**
 * Sunucudaki yol: `{sahip}/{ilaç}-{zaman}.jpg`. İlk klasör sahibi söyler; erişim kuralı
 * (sahip ve bağlı aile) buna bakar. Zaman, değişen fotoğrafın eski önbelleğe takılmamasını sağlar.
 */
export function photoPathFor(ownerId: string, medicationId: string, now: Date) {
  return `${ownerId}/${medicationId}-${now.getTime()}.jpg`;
}
