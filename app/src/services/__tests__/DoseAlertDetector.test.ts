import type { DoseLog } from '@/models';
import { makeMedication } from '@/test-utils/fakes';

import { DoseAlertDetector } from '../DoseAlertDetector';

const detector = new DoseAlertDetector();
const aspirin = makeMedication({ id: 'ilac1', name: 'Aspirin', times: ['08:00'] });
const SIX_HOURS = 6 * 60 * 60 * 1000;

function detect(now: string, timeZone: string, doseLogs: DoseLog[] = [], since?: string) {
  const at = new Date(now);
  return detector.detect({
    medications: [aspirin],
    doseLogs,
    timeZone,
    now: at,
    since: since ? new Date(since) : new Date(at.getTime() - SIX_HOURS),
  });
}

const log = (takenAt: string, extra: Partial<DoseLog> = {}): DoseLog => ({
  id: 'ilac1_2026-12-05_08:00',
  medicationId: 'ilac1',
  date: '2026-12-05',
  time: '08:00',
  takenAt,
  ...extra,
});

describe('DoseAlertDetector: hastanın saat dilimine göre olaylar (tur3-plan D)', () => {
  it("aynı UTC anında İstanbul'daki doz kaçırılmış, Famagusta'daki (kışın UTC+2) bekliyor", () => {
    // 05:31 UTC = İstanbul 08:31, Famagusta 07:31.
    expect(detect('2026-12-05T05:31:00Z', 'Europe/Istanbul')).toEqual([
      {
        doseId: 'ilac1_2026-12-05_08:00',
        medicationId: 'ilac1',
        medicationName: 'Aspirin',
        kind: 'missed',
        scheduledAt: new Date('2026-12-05T05:00:00Z'),
      },
    ]);
    expect(detect('2026-12-05T05:31:00Z', 'Asia/Famagusta')).toEqual([]);
  });

  it('Famagusta yazın UTC+3: aynı saatte kaçırılmış sayılır', () => {
    expect(detect('2026-07-05T05:31:00Z', 'Asia/Famagusta')).toEqual([
      expect.objectContaining({
        kind: 'missed',
        doseId: 'ilac1_2026-07-05_08:00',
        scheduledAt: new Date('2026-07-05T05:00:00Z'),
      }),
    ]);
  });

  it('30 dakika dolmadan kaçırılmış sayılmaz', () => {
    expect(detect('2026-12-05T05:30:00Z', 'Europe/Istanbul')).toEqual([]);
  });

  it('çok erken alınan doz: onay anı gerçek ISO olarak taşınır', () => {
    // İstanbul 05:30'da alındı (02:30 UTC), saat 08:00.
    const alerts = detect('2026-12-05T03:00:00Z', 'Europe/Istanbul', [
      log('2026-12-05T02:30:00.000Z'),
    ]);
    expect(alerts).toEqual([
      expect.objectContaining({ kind: 'very_early', takenAt: '2026-12-05T02:30:00.000Z' }),
    ]);
  });

  it('2 saatten fazla geç alınan doz; 2 saat içinde geç alınan için olay yok', () => {
    expect(
      detect('2026-12-05T08:00:00Z', 'Europe/Istanbul', [log('2026-12-05T07:01:00.000Z')]),
    ).toEqual([expect.objectContaining({ kind: 'late_over_2h' })]);
    expect(
      detect('2026-12-05T08:00:00Z', 'Europe/Istanbul', [log('2026-12-05T06:30:00.000Z')]),
    ).toEqual([]);
  });

  it('atlanan doz: bilgi niteliğinde "skipped" olayı; onay anı taşınmaz', () => {
    expect(
      detect('2026-12-05T08:00:00Z', 'Europe/Istanbul', [
        log('2026-12-05T04:00:00.000Z', { status: 'skipped' }),
      ]),
    ).toEqual([
      {
        doseId: 'ilac1_2026-12-05_08:00',
        medicationId: 'ilac1',
        medicationName: 'Aspirin',
        kind: 'skipped',
        scheduledAt: new Date('2026-12-05T05:00:00Z'),
      },
    ]);
  });

  it('saatinden önce atlanan doz da hemen bildirilir', () => {
    // İstanbul 07:00'de (04:00 UTC) 08:00 dozu atlandı.
    expect(
      detect('2026-12-05T04:05:00Z', 'Europe/Istanbul', [
        log('2026-12-05T04:00:00.000Z', { status: 'skipped' }),
      ]),
    ).toEqual([expect.objectContaining({ kind: 'skipped' })]);
  });

  it('geriye dönük taşma yok: 6 saatten eski ve bağlantıdan önceki dozlar atlanır', () => {
    // Dünün 08:00 dozu da kaçırılmış ama 24 saat önce; yalnızca bugününki gelir.
    expect(detect('2026-12-05T05:31:00Z', 'Europe/Istanbul')).toHaveLength(1);
    // Bağlantı 08:10'da kuruldu: 08:00 dozu bağlantıdan önce.
    expect(detect('2026-12-05T05:31:00Z', 'Europe/Istanbul', [], '2026-12-05T05:10:00Z')).toEqual(
      [],
    );
  });

  it("gece yarısını geçen doz: İstanbul 23:50 dozu ertesi gün 00:21'de kaçırılmış", () => {
    const late = makeMedication({ id: 'gece', name: 'Gece', times: ['23:50'] });
    const alerts = detector.detect({
      medications: [late],
      doseLogs: [],
      timeZone: 'Europe/Istanbul',
      now: new Date('2026-12-05T21:21:00Z'),
      since: new Date('2026-12-05T15:00:00Z'),
    });
    expect(alerts).toEqual([
      expect.objectContaining({
        doseId: 'gece_2026-12-05_23:50',
        scheduledAt: new Date('2026-12-05T20:50:00Z'),
      }),
    ]);
  });
});
