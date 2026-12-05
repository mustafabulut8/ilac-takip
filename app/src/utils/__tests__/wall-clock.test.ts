import { WallClock } from '../wall-clock';

// Jest Europe/Berlin'de çalışır; hasta başka saat diliminde (tur3-plan D3).
const fields = (date: Date) => [
  date.getFullYear(),
  date.getMonth() + 1,
  date.getDate(),
  date.getHours(),
  date.getMinutes(),
];

describe('WallClock: anı hastanın duvar saatine çevirir', () => {
  const istanbul = new WallClock('Europe/Istanbul');
  const famagusta = new WallClock('Asia/Famagusta');

  it('İstanbul her zaman UTC+3', () => {
    expect(fields(istanbul.toWall(new Date('2026-12-05T05:00:00Z')))).toEqual([2026, 12, 5, 8, 0]);
    expect(fields(istanbul.toWall(new Date('2026-07-05T05:00:00Z')))).toEqual([2026, 7, 5, 8, 0]);
  });

  it('Famagusta kışın UTC+2, yazın UTC+3', () => {
    expect(fields(famagusta.toWall(new Date('2026-12-05T05:00:00Z')))).toEqual([2026, 12, 5, 7, 0]);
    expect(fields(famagusta.toWall(new Date('2026-07-05T05:00:00Z')))).toEqual([2026, 7, 5, 8, 0]);
  });

  it('gece yarısını geçen an ertesi güne düşer', () => {
    expect(fields(istanbul.toWall(new Date('2026-12-05T22:30:00Z')))).toEqual([2026, 12, 6, 1, 30]);
  });

  it("fromWall tersidir: hastanın 08:00'i gerçek ana döner", () => {
    expect(istanbul.fromWall(new Date(2026, 11, 5, 8, 0)).toISOString()).toBe(
      '2026-12-05T05:00:00.000Z',
    );
    expect(famagusta.fromWall(new Date(2026, 11, 5, 8, 0)).toISOString()).toBe(
      '2026-12-05T06:00:00.000Z',
    );
    expect(famagusta.fromWall(new Date(2026, 6, 5, 8, 0)).toISOString()).toBe(
      '2026-07-05T05:00:00.000Z',
    );
  });

  it('ISO metni duvar saatine çevirir; okunamayan metin olduğu gibi kalır', () => {
    const wall = new Date(istanbul.toWallIso('2026-12-05T05:00:00.000Z'));
    expect(fields(wall)).toEqual([2026, 12, 5, 8, 0]);
    expect(istanbul.toWallIso('bozuk')).toBe('bozuk');
  });

  it('tanınmayan saat dilimi kurulurken hata verir', () => {
    expect(() => new WallClock('Mars/Olympus')).toThrow(RangeError);
  });
});
