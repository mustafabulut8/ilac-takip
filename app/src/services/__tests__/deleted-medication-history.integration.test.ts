import { makeMedication, MemoryKeyValueStore } from '@/test-utils/fakes';
import { addDays, startOfWeek } from '@/utils/date';

import { DoseCalculator } from '../DoseCalculator';
import { HistoryService } from '../HistoryService';
import { LocalDeviceStore } from '../local/LocalDeviceStore';
import { LocalDoseLogRepository } from '../local/LocalDoseLogRepository';
import { LocalMedicationRepository } from '../local/LocalMedicationRepository';
import { MedicationService } from '../MedicationService';

/** Perşembe 13 Kasım 09:00; ilaç bu anda silinir. */
const NOW = new Date(2026, 10, 13, 9, 0);

/**
 * Hata (docs/ilerleme.md "Bilinen Eksikler"): silinen ilacın dozları Geçmiş'te
 * görünmüyordu. Doz kayıtları duruyor ama ilaç listeden çıktığı için hesaplanamıyordu.
 */
function setup(initial: Record<string, string> = {}) {
  const store = new MemoryKeyValueStore(initial);
  const device = new LocalDeviceStore(store, () => NOW);
  const repositories = {
    medications: new LocalMedicationRepository(device),
    doseLogs: new LocalDoseLogRepository(device),
  };
  const reminders = { sync: jest.fn(async () => undefined), cancelMedication: jest.fn() };
  const photos = { savePhoto: jest.fn(), deletePhoto: jest.fn() };
  const service = new MedicationService(repositories, photos, reminders, () => NOW);
  const history = new HistoryService(new DoseCalculator());
  return { repositories, service, history };
}

const aspirin = makeMedication({
  id: 'ilac1',
  name: 'Aspirin',
  times: ['08:00', '20:00'],
  createdAt: new Date(2026, 10, 10, 7, 0).toISOString(),
  startDate: '2026-11-10',
});

/** Telefonu yeniden açınca Geçmiş'in göreceği hafta. */
async function weekAfterReopen(service: MedicationService, history: HistoryService) {
  const data = await service.load();
  return history.getWeek(startOfWeek(NOW), data.medications, data.doseLogs, NOW, data.archived);
}

describe('Geçmiş: silinen ilaç', () => {
  it('silinmeden önceki alınan ve kaçırılan dozlar görünmeye devam eder', async () => {
    const { repositories, service, history } = setup();
    await repositories.medications.add(aspirin);
    await repositories.doseLogs.recordDose(
      {
        id: 'ilac1_2026-11-12_08:00',
        medicationId: 'ilac1',
        date: '2026-11-12',
        time: '08:00',
        takenAt: new Date(2026, 10, 12, 8, 5).toISOString(),
      },
      aspirin,
    );

    await service.remove([aspirin], 'ilac1');
    const week = await weekAfterReopen(service, history);

    const wednesday = week.days.find((day) => day.date === '2026-11-12');
    expect(wednesday?.doses.map((dose) => [dose.time, dose.status])).toEqual([
      ['08:00', 'alindi'],
      ['20:00', 'kacirildi'],
    ]);
    expect(wednesday?.doses[0]?.medication.name).toBe('Aspirin');
    expect(wednesday?.doses[0]?.medication.deletedAt).toBe(NOW.toISOString());
  });

  it('silindiği günden sonra doz üretilmez', async () => {
    const { repositories, service, history } = setup();
    await repositories.medications.add(aspirin);

    await service.remove([aspirin], 'ilac1');
    const week = await weekAfterReopen(service, history);

    // 13 Kasım 08:00 silinmeden önceydi; 20:00 ve sonraki günler yok.
    const thursday = week.days.find((day) => day.date === '2026-11-13');
    expect(thursday?.doses.map((dose) => [dose.time, dose.status])).toEqual([
      ['08:00', 'kacirildi'],
    ]);
    const nextDay = history.getWeek(
      addDays(startOfWeek(NOW), 7),
      [],
      [],
      addDays(NOW, 7),
      (await service.load()).archived,
    );
    expect(nextDay.days.flatMap((day) => day.doses)).toEqual([]);
  });

  it('silinen ilaç Bugün ekranının listesine girmez', async () => {
    const { repositories, service } = setup();
    await repositories.medications.add(aspirin);

    await service.remove([aspirin], 'ilac1');

    expect((await service.load()).medications).toEqual([]);
  });

  it('arşivden önce silinmiş ilacın kayıtları "Silinmiş ilaç" adıyla alındı görünür', async () => {
    const orphan = {
      id: 'eski_2026-11-11_09:00',
      medicationId: 'eski',
      date: '2026-11-11',
      time: '09:00',
      takenAt: new Date(2026, 10, 11, 9, 2).toISOString(),
    };
    const { service, history } = setup({
      medications: '[]',
      doseLogs: JSON.stringify([orphan]),
      schemaVersion: '4',
    });

    const week = await weekAfterReopen(service, history);

    const tuesday = week.days.find((day) => day.date === '2026-11-11');
    expect(tuesday?.doses.map((dose) => [dose.medication.name, dose.time, dose.status])).toEqual([
      ['Silinmiş ilaç', '09:00', 'alindi'],
    ]);
    expect(week.taken).toBe(1);
  });
});
