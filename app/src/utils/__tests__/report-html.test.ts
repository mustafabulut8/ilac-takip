import type { AdherenceReport } from '@/models';

import { reportHtml } from '../report-html';

const counts = { taken: 38, missed: 3, skipped: 1, early: 2, late: 1, adherence: 90 };
const REPORT: AdherenceReport = {
  patientName: 'Ayşe Yılmaz',
  period: { from: '2026-11-06', to: '2026-12-05' },
  createdAt: new Date(2026, 11, 5, 15, 4).toISOString(),
  medications: [
    {
      id: 'asp',
      name: 'Aspirin',
      dose: '100 mg',
      times: ['08:00', '20:00'],
      mealTiming: 'full',
      counts,
    },
    {
      id: 'vit',
      name: '<script>alert(1)</script>',
      dose: '"1" & <b>',
      times: ['12:00'],
      mealTiming: 'any',
      deletedAt: new Date(2026, 10, 12, 18, 0).toISOString(),
      counts: { ...counts, adherence: null },
    },
  ],
  total: counts,
  missed: [{ date: '2026-11-20', time: '08:00', medicationName: 'Aspirin' }],
  skipped: [],
  early: [
    {
      date: '2026-11-21',
      time: '08:00',
      medicationName: 'Aspirin',
      takenAt: new Date(2026, 10, 21, 5, 30).toISOString(),
      timingLabel: 'Çok erken alındı · 2 saat 30 dakika önce',
    },
  ],
  late: [],
};

describe('reportHtml', () => {
  const html = reportHtml(REPORT);

  it('başlık, ad, dönem ve oluşturulma anı', () => {
    expect(html).toContain('İlaç kullanım raporu');
    expect(html).toContain('Ayşe Yılmaz');
    expect(html).toContain('6 Kasım 2026 – 5 Aralık 2026');
    expect(html).toContain('5 Aralık 2026 15:04');
  });

  it('uyum oranı ve sayılar ayrı ayrı; tıbbi yorum yok', () => {
    expect(html).toContain('%90');
    expect(html).toContain('Alınan 38 · Kaçırılan 3 · Atlanan 1');
    expect(html).toContain('Erken 2 · Geç 1');
    expect(html).toContain('Bu rapor hastanın uygulamada işaretlediği kayıtlara dayanır.');
    expect(html).not.toMatch(/iyi|kötü|yetersiz|başarılı/i);
  });

  it('ilaç listesi: doz, saatler, aç/tok; silinmiş ilaç notu', () => {
    expect(html).toContain('08:00, 20:00');
    expect(html).toContain('Tok karnına');
    expect(html).toContain('(silindi: 12 Kasım)');
  });

  it('listelerde tarih, saat, onay anı ve fark; boş liste "Yok"', () => {
    expect(html).toContain('20 Kasım 2026');
    expect(html).toContain('05:30');
    expect(html).toContain('Çok erken alındı · 2 saat 30 dakika önce');
    expect(html).toMatch(/Atlanan dozlar<\/h2>\s*<p[^>]*>Yok<\/p>/);
  });

  it('bütün metinler kaçışlanır; uyumu olmayan ilaçta "–"', () => {
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(html).toContain('&quot;1&quot; &amp; &lt;b&gt;');
    expect(html).toContain('<td class="sayi">–</td>');
  });

  it('kâğıtta yazılar en az 12pt', () => {
    const sizes = [...html.matchAll(/font-size:\s*(\d+)pt/g)].map((match) => Number(match[1]));
    expect(sizes.length).toBeGreaterThan(0);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(12);
  });
});
