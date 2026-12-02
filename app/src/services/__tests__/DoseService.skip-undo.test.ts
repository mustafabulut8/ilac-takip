import { doseLogIdOf, getMedicationForm, type DoseLog } from '@/models';
import { FakeStorage, makeMedication } from '@/test-utils/fakes';

import { DoseCalculator } from '../DoseCalculator';
import { DoseService } from '../DoseService';
import { HistoryService } from '../HistoryService';

const NOW = new Date(2026, 10, 16, 9, 0);
const tablet = makeMedication({ id: 'ilac1', stock: 10, amount: 1, times: ['08:00', '20:00'] });

function setup(doseLogs: DoseLog[] = []) {
  const storage = new FakeStorage();
  storage.medications = [tablet];
  storage.doseLogs = doseLogs;
  const snoozes = {
    cancelSnooze: jest.fn().mockResolvedValue(undefined),
    sync: jest.fn().mockResolvedValue(undefined),
  };
  const calculator = new DoseCalculator();
  const service = new DoseService(storage.doseLogRepository, snoozes, calculator, () => NOW);
  return { storage, snoozes, calculator, service };
}

const state = (storage: FakeStorage) => ({
  medications: storage.medications,
  doseLogs: storage.doseLogs,
});

describe('"Bu dozu atla" (ADR-032)', () => {
  it('atlanan doz kaydedilir, stok değişmez, ertelenmiş bildirim kalkar', async () => {
    const { storage, snoozes, service } = setup();

    const next = await service.skipDose(state(storage), 'ilac1', '2026-11-16', '08:00');

    expect(next?.doseLogs).toEqual([
      {
        id: 'ilac1_2026-11-16_08:00',
        medicationId: 'ilac1',
        date: '2026-11-16',
        time: '08:00',
        takenAt: NOW.toISOString(),
        status: 'skipped',
      },
    ]);
    expect(storage.medications[0]?.stock).toBe(10);
    expect(snoozes.cancelSnooze).toHaveBeenCalledWith('ilac1', '2026-11-16', '08:00');
  });

  it('kaydı olan doz yeniden atlanamaz ve atlanan doz onaylanamaz', async () => {
    const { storage, service } = setup();
    await service.skipDose(state(storage), 'ilac1', '2026-11-16', '08:00');

    expect(await service.skipDose(state(storage), 'ilac1', '2026-11-16', '08:00')).toBeNull();
    expect(await service.confirmDose(state(storage), 'ilac1', '2026-11-16', '08:00')).toBeNull();
  });

  it('atlanan doz "atlandi" hesaplanır; alınmış sayılmaz, kaçırılmış da sayılmaz', async () => {
    const { storage, service, calculator } = setup();
    await service.skipDose(state(storage), 'ilac1', '2026-11-16', '08:00');

    const doses = calculator.getTodayDoses(storage.medications, storage.doseLogs, NOW);
    expect(doses.map((dose) => [dose.time, dose.status])).toEqual([
      ['08:00', 'atlandi'],
      ['20:00', 'bekliyor'],
    ]);
    expect(doses[0]?.takenAt).toBeUndefined();
    expect(doses[0]?.timing).toBeUndefined();
    expect(calculator.progressOf(doses)).toEqual({ total: 2, taken: 0, remaining: 1, percent: 0 });
    expect(calculator.focusDose(doses, NOW)?.time).toBe('20:00');
  });

  it('Geçmiş uyumu: alınan / (alınan + kaçırılan + atlanan); atlanan ayrıca sayılır', () => {
    const history = new HistoryService(new DoseCalculator());
    const logs: DoseLog[] = [
      {
        id: doseLogIdOf('ilac1', '2026-11-15', '08:00'),
        medicationId: 'ilac1',
        date: '2026-11-15',
        time: '08:00',
        takenAt: new Date(2026, 10, 15, 8).toISOString(),
      },
      {
        id: doseLogIdOf('ilac1', '2026-11-15', '20:00'),
        medicationId: 'ilac1',
        date: '2026-11-15',
        time: '20:00',
        takenAt: '',
        status: 'skipped',
      },
    ];
    const medication = { ...tablet, createdAt: new Date(2026, 10, 15, 7).toISOString() };
    const week = history.getWeek(new Date(2026, 10, 16), [medication], logs, NOW);
    // Pazartesi 16 Kasım haftası: yalnızca 08:00 kaçırıldı (20:00 henüz bekliyor).
    expect(week).toMatchObject({ taken: 0, missed: 1, skipped: 0, adherence: 0 });

    const previous = history.getWeek(new Date(2026, 10, 9), [medication], logs, NOW);
    expect(previous).toMatchObject({ taken: 1, missed: 0, skipped: 1, adherence: 50 });
    expect(previous.days.find((day) => day.date === '2026-11-15')?.summary).toBe('some');
  });
});

describe('"Geri al" (ADR-030)', () => {
  it('alınan doz geri alınınca kayıt silinir, stok formun kuralıyla geri eklenir', async () => {
    const { storage, service, calculator } = setup();
    const taken = await service.confirmDose(state(storage), 'ilac1', '2026-11-16', '08:00');
    expect(taken?.medications[0]?.stock).toBe(9);

    const next = await service.undoDose(state(storage), 'ilac1_2026-11-16_08:00');

    expect(next?.doseLogs).toEqual([]);
    expect(next?.medications[0]?.stock).toBe(10);
    expect(storage.doseLogs).toEqual([]);
    expect(storage.medications[0]?.stock).toBe(10);
    // Doz yeniden kayıtsız: 09:00'da 08:00 dozunun süresi geçtiği için kaçırıldı; 20:00 bekliyor.
    const doses = calculator.getTodayDoses(storage.medications, storage.doseLogs, NOW);
    expect(doses.map((dose) => dose.status)).toEqual(['kacirildi', 'bekliyor']);
  });

  it('atlanan doz geri alınınca stok değişmez', async () => {
    const { storage, service } = setup();
    await service.skipDose(state(storage), 'ilac1', '2026-11-16', '08:00');

    const next = await service.undoDose(state(storage), 'ilac1_2026-11-16_08:00');

    expect(next?.doseLogs).toEqual([]);
    expect(storage.medications[0]?.stock).toBe(10);
  });

  it('iki kez basılırsa stok iki kez artmaz', async () => {
    const { storage, service } = setup();
    await service.confirmDose(state(storage), 'ilac1', '2026-11-16', '08:00');
    await service.undoDose(state(storage), 'ilac1_2026-11-16_08:00');

    expect(await service.undoDose(state(storage), 'ilac1_2026-11-16_08:00')).toBeNull();
    expect(storage.medications[0]?.stock).toBe(10);
  });

  it('ilacı silinmiş dozun kaydı geri alınamaz', async () => {
    const { storage, service } = setup([
      {
        id: 'yok_2026-11-16_08:00',
        medicationId: 'yok',
        date: '2026-11-16',
        time: '08:00',
        takenAt: '',
      },
    ]);
    expect(await service.undoDose(state(storage), 'yok_2026-11-16_08:00')).toBeNull();
  });
});

describe('MedicationForm.stockAfterUndo', () => {
  it('sayılan formda miktar kadar artar (en fazla 999); yarım tablet de geri gelir', () => {
    const form = getMedicationForm('tablet');
    expect(form.stockAfterUndo(9, 1)).toBe(10);
    expect(form.stockAfterUndo(9, 0.5)).toBe(9.5);
    expect(form.stockAfterUndo(999, 1)).toBe(999);
    expect(form.stockAfterUndo(Number.NaN, 1)).toBe(1);
  });

  it('sayılamayan formda değişmez', () => {
    expect(getMedicationForm('syrup').stockAfterUndo(3, 1)).toBe(3);
  });
});
