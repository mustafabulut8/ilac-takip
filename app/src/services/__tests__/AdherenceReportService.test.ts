import type { ArchivedMedication, DoseLog } from '@/models';
import { makeMedication } from '@/test-utils/fakes';

import { AdherenceReportService } from '../AdherenceReportService';
import { DoseCalculator } from '../DoseCalculator';

/** Cuma 13 Kasım 2026 10:00; rapor 10–13 Kasım. */
const NOW = new Date(2026, 10, 13, 10, 0);
const PERIOD = { from: '2026-11-10', to: '2026-11-13' };

const taken = (medicationId: string, date: string, time: string, at: Date): DoseLog => ({
  id: `${medicationId}_${date}_${time}`,
  medicationId,
  date,
  time,
  takenAt: at.toISOString(),
});
const skipped = (medicationId: string, date: string, time: string): DoseLog => ({
  ...taken(medicationId, date, time, new Date(2026, 10, 1)),
  status: 'skipped',
});

const aspirin = makeMedication({
  id: 'asp',
  name: 'Aspirin',
  dose: '100 mg',
  times: ['08:00'],
  mealTiming: 'full',
  startDate: '2026-11-01',
  createdAt: new Date(2026, 10, 1).toISOString(),
});
const metformin = makeMedication({
  id: 'met',
  name: 'Metformin',
  dose: '500 mg',
  times: ['09:00', '21:00'],
  startDate: '2026-11-01',
  createdAt: new Date(2026, 10, 1).toISOString(),
});
const deleted: ArchivedMedication = {
  ...makeMedication({
    id: 'vit',
    name: 'Vitamin D',
    times: ['12:00'],
    startDate: '2026-11-01',
    createdAt: new Date(2026, 10, 1).toISOString(),
  }),
  deletedAt: new Date(2026, 10, 11, 18, 0).toISOString(),
};

function build(doseLogs: DoseLog[], archived: ArchivedMedication[] = []) {
  return new AdherenceReportService(new DoseCalculator()).build({
    patientName: 'ayşe yılmaz',
    medications: [aspirin, metformin],
    archived,
    doseLogs,
    period: PERIOD,
    now: NOW,
  });
}

describe('AdherenceReportService', () => {
  const logs = [
    taken('asp', '2026-11-10', '08:00', new Date(2026, 10, 10, 8, 5)),
    taken('asp', '2026-11-11', '08:00', new Date(2026, 10, 11, 5, 30)), // 2,5 saat erken
    skipped('asp', '2026-11-12', '08:00'),
    taken('asp', '2026-11-13', '08:00', new Date(2026, 10, 13, 9, 15)), // 1 saat 15 dk geç
    taken('met', '2026-11-10', '09:00', new Date(2026, 10, 10, 9, 0)),
    taken('met', '2026-11-10', '21:00', new Date(2026, 10, 10, 21, 0)),
    taken('met', '2026-11-11', '09:00', new Date(2026, 10, 11, 9, 0)),
    taken('met', '2026-11-12', '09:00', new Date(2026, 10, 12, 9, 0)),
    taken('met', '2026-11-12', '21:00', new Date(2026, 10, 12, 21, 0)),
  ];

  it('başlık bilgileri: ad biçimlenir, dönem ve oluşturulma anı', () => {
    const report = build(logs);
    expect(report.patientName).toBe('Ayşe Yılmaz');
    expect(report.period).toEqual(PERIOD);
    expect(report.createdAt).toBe(NOW.toISOString());
  });

  it('uyum alınan / (alınan + kaçırılan + atlanan); bekleyen doz sayılmaz', () => {
    const report = build(logs);
    // Metformin: 13 Kasım 09:00 kaçırıldı (10:00 > 09:30), 21:00 bekliyor; 11 Kasım 21:00 kaçırıldı.
    expect(report.medications.map((item) => [item.name, item.counts])).toEqual([
      ['Aspirin', { taken: 3, missed: 0, skipped: 1, early: 1, late: 1, adherence: 75 }],
      ['Metformin', { taken: 5, missed: 2, skipped: 0, early: 0, late: 0, adherence: 71 }],
    ]);
    expect(report.total).toEqual({
      taken: 8,
      missed: 2,
      skipped: 1,
      early: 1,
      late: 1,
      adherence: 73,
    });
  });

  it('ilaç bilgileri: doz, saatler, aç/tok', () => {
    const [first] = build(logs).medications;
    expect(first).toMatchObject({
      dose: '100 mg',
      times: ['08:00'],
      mealTiming: 'full',
      deletedAt: undefined,
    });
  });

  it('listeler: kaçırılan, atlanan, erken ve geç dozlar tarih sırasıyla', () => {
    const report = build(logs);
    expect(report.missed.map((dose) => [dose.date, dose.time, dose.medicationName])).toEqual([
      ['2026-11-11', '21:00', 'Metformin'],
      ['2026-11-13', '09:00', 'Metformin'],
    ]);
    expect(report.skipped.map((dose) => [dose.date, dose.medicationName])).toEqual([
      ['2026-11-12', 'Aspirin'],
    ]);
    expect(report.early).toEqual([
      expect.objectContaining({
        date: '2026-11-11',
        time: '08:00',
        takenAt: new Date(2026, 10, 11, 5, 30).toISOString(),
        timingLabel: 'Çok erken alındı · 2 saat 30 dakika önce',
      }),
    ]);
    expect(report.late[0]?.timingLabel).toBe('Geç alındı · 1 saat 15 dakika sonra');
  });

  it('silinmiş ilaç silinene kadarki dozlarıyla ve silinme tarihiyle yer alır', () => {
    const report = build(logs, [deleted]);
    const vitamin = report.medications.find((item) => item.id === 'vit');
    expect(vitamin).toMatchObject({
      name: 'Vitamin D',
      times: ['12:00'],
      deletedAt: deleted.deletedAt,
      // 10 ve 11 Kasım 12:00 kaçırıldı; 12 ve 13 Kasım silindikten sonra.
      counts: { taken: 0, missed: 2, skipped: 0, early: 0, late: 0, adherence: 0 },
    });
  });

  it('dönemde dozu olmayan silinmiş ilaç listelenmez; doz yoksa uyum yok', () => {
    const old = { ...deleted, deletedAt: new Date(2026, 10, 5).toISOString() };
    const report = new AdherenceReportService(new DoseCalculator()).build({
      patientName: 'Ali',
      medications: [],
      archived: [old],
      doseLogs: [],
      period: PERIOD,
      now: NOW,
    });
    expect(report.medications).toEqual([]);
    expect(report.total.adherence).toBeNull();
  });
});
