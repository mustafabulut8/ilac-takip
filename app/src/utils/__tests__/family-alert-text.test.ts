import type { FamilyAlertFacts } from '@/models';

import { alertEmail, alertSentence, alertTitle } from '../family-alert-text';

/** Testte saat Europe/Berlin değil, metnin kendi saat biçimi (UTC) kullanılır. */
const utcClock = (instant: Date) => instant.toISOString().slice(11, 16);

const missed: FamilyAlertFacts = {
  kind: 'missed',
  medicationName: 'Metformin',
  scheduledAt: '2026-12-05T08:00:00.000Z',
  takenAt: null,
};

describe('aile uyarısının metni (ADR-028: olay düz cümleyle, tavsiye yok)', () => {
  it('kaçırılan doz: "… 08:30\'a kadar uygulamada işaretlenmedi."', () => {
    expect(alertSentence(missed, 'Ayşe Yılmaz', utcClock)).toBe(
      "Ayşe Yılmaz'ın 08:00 Metformin dozu 08:30'a kadar uygulamada işaretlenmedi.",
    );
    expect(alertTitle('missed')).toBe('Doz işaretlenmedi');
  });

  it('atlanan doz: "Ayşe Yılmaz 08:00 Metformin dozunu atladı."', () => {
    expect(alertSentence({ ...missed, kind: 'skipped' }, 'Ayşe Yılmaz', utcClock)).toBe(
      'Ayşe Yılmaz 08:00 Metformin dozunu atladı.',
    );
    expect(alertTitle('skipped')).toBe('Doz atlandı');
  });

  it('çok erken ve 2 saatten fazla geç alınan doz süreyle yazılır', () => {
    expect(
      alertSentence(
        { ...missed, kind: 'very_early', takenAt: '2026-12-05T05:30:00.000Z' },
        'Ali',
        utcClock,
      ),
    ).toBe(
      "Ali'nin 08:00 Metformin dozu 05:30'da alındı olarak işaretlendi (doz saatinden 2 saat 30 dakika önce).",
    );
    expect(
      alertSentence(
        { ...missed, kind: 'late_over_2h', takenAt: '2026-12-05T10:15:00.000Z' },
        'Ali',
        utcClock,
      ),
    ).toBe(
      "Ali'nin 08:00 Metformin dozu 10:15'te alındı olarak işaretlendi (doz saatinden 2 saat 15 dakika sonra).",
    );
  });

  it('e-posta: konu, cümle, telefonun son bağlantısı ve kapatma bilgisi', () => {
    const email = alertEmail({
      facts: missed,
      patientName: 'Ayşe Yılmaz',
      clock: utcClock,
      lastSyncedAt: '2026-12-05T07:12:00.000Z',
      now: new Date('2026-12-05T08:31:00.000Z'),
    });
    expect(email.subject).toBe('İlaç hatırlatması: Ayşe Yılmaz');
    expect(email.text).toBe(
      [
        'Merhaba,',
        '',
        "Ayşe Yılmaz'ın 08:00 Metformin dozu 08:30'a kadar uygulamada işaretlenmedi. Telefon en son 07:12'de bağlandı.",
        '',
        "Bu bildirim uygulamadaki kayıtlara dayanır. Ayarlar > Bildirimler'den kapatabilirsiniz.",
      ].join('\n'),
    );
  });

  it('telefon 24 saatten uzun bağlanmadıysa bunu söyler; bilinmiyorsa cümle yok', () => {
    const base = {
      facts: missed,
      patientName: 'Ali',
      clock: utcClock,
      now: new Date('2026-12-05T08:31:00Z'),
    };
    expect(alertEmail({ ...base, lastSyncedAt: '2026-12-04T06:00:00Z' }).text).toContain(
      'Telefon 24 saatten uzun süredir internete bağlanmadı.',
    );
    expect(alertEmail({ ...base, lastSyncedAt: null }).text).not.toContain('Telefon');
  });

  it('alınmış dozda bağlantı cümlesi yok (kayıt zaten ulaştı)', () => {
    const email = alertEmail({
      facts: { ...missed, kind: 'very_early', takenAt: '2026-12-05T05:30:00.000Z' },
      patientName: 'Ali',
      clock: utcClock,
      lastSyncedAt: '2026-12-05T05:31:00Z',
      now: new Date('2026-12-05T05:35:00Z'),
    });
    expect(email.text).not.toContain('Telefon');
  });
});
