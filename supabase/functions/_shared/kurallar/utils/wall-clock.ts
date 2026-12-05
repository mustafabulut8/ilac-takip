// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/utils/wall-clock.ts
/**
 * Bir anı belirli bir saat dilimindeki "duvar saatine" çevirir (tur3-plan D3).
 *
 * Doz hesabı (`DoseCalculator`) yerel saat fonksiyonlarıyla çalışır (`getHours`, `setHours`).
 * Telefonda yerel saat hastanın saatidir; sunucuda değildir. Hesabı değiştirmemek için
 * anlar, yerel alanları hastanın duvar saatini gösteren `Date`'lere çevrilir: hastanın
 * 08:00'i hangi ortamda çalışırsa çalışsın `getHours() === 8` olur. Sonuçtaki gerçek an
 * `fromWall` ile geri alınır.
 *
 * Sınırlılık: çalışan ortamın kendi yaz saati geçişindeki bir saatlik aralıkta duvar saati
 * yerel `Date` ile gösterilemeyebilir. Sunucu UTC'de çalıştığı için orada bu olmaz.
 */
export class WallClock {
  private readonly format: Intl.DateTimeFormat;

  /** Tanınmayan saat dilimi `RangeError` verir. */
  constructor(timeZone: string) {
    this.format = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
  }

  /** Gerçek an → yerel alanları hastanın duvar saati olan `Date`. */
  toWall(instant: Date): Date {
    const parts = this.partsOf(instant);
    return new Date(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
      instant.getUTCMilliseconds(),
    );
  }

  /** ISO metin için `toWall`; okunamayan metin değişmez (hesap onu zaten geçersiz sayar). */
  toWallIso(iso: string): string {
    const instant = new Date(iso);
    return Number.isNaN(instant.getTime()) ? iso : this.toWall(instant).toISOString();
  }

  /** Duvar saati → gerçek an (`toWall`'ın tersi). */
  fromWall(wall: Date): Date {
    const asUtc = Date.UTC(
      wall.getFullYear(),
      wall.getMonth(),
      wall.getDate(),
      wall.getHours(),
      wall.getMinutes(),
      wall.getSeconds(),
      wall.getMilliseconds(),
    );
    // İlk tahmin hastanın o andaki farkıyla düzeltilir; yaz saati sınırı için bir kez daha.
    let instant = asUtc - this.offsetAt(asUtc);
    instant = asUtc - this.offsetAt(instant);
    return new Date(instant);
  }

  /** O anda hastanın saatinin UTC'den farkı (ms). */
  private offsetAt(instant: number) {
    const parts = this.partsOf(new Date(instant));
    const wallAsUtc = Date.UTC(
      parts.year,
      parts.month - 1,
      parts.day,
      parts.hour,
      parts.minute,
      parts.second,
    );
    return wallAsUtc - Math.floor(instant / 1000) * 1000;
  }

  private partsOf(instant: Date) {
    const values: Record<string, number> = {};
    for (const part of this.format.formatToParts(instant)) {
      if (part.type !== 'literal') values[part.type] = Number(part.value);
    }
    return {
      year: values.year ?? 0,
      month: values.month ?? 1,
      day: values.day ?? 1,
      hour: values.hour ?? 0,
      minute: values.minute ?? 0,
      second: values.second ?? 0,
    };
  }
}
