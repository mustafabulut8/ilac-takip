import type { DoseLog } from '@/models';
import {
  deviceNotifications,
  FakeMedicationRows,
  makeMedication,
  MemoryKeyValueStore,
} from '@/test-utils/fakes';

import { LocalDeviceStore } from '../local/LocalDeviceStore';
import { LocalDoseLogRepository } from '../local/LocalDoseLogRepository';
import { LocalMedicationRepository } from '../local/LocalMedicationRepository';
import { NotificationService } from '../NotificationService';
import { OfflineFirstDoseLogRepository, OfflineFirstMedicationRepository, Outbox } from '../Outbox';
import { RemoteMedicationRepository } from '../RemoteMedicationRepository';
import { SyncService } from '../SyncService';

const OWNER = 'yasli';
const NOW = new Date(2026, 11, 6, 15, 0);
const medication = makeMedication({ stock: 10 });
const log: DoseLog = {
  id: 'ilac1_2026-12-06_19:00',
  medicationId: 'ilac1',
  date: '2026-12-06',
  time: '19:00',
  takenAt: NOW.toISOString(),
};

async function setup({ enabled = true } = {}) {
  const store = new MemoryKeyValueStore({
    medications: JSON.stringify([medication]),
    schemaVersion: '4',
  });
  const deviceStore = new LocalDeviceStore(store, () => NOW);
  const localMedications = new LocalMedicationRepository(deviceStore);
  const localDoseLogs = new LocalDoseLogRepository(deviceStore);
  const rows = new FakeMedicationRows();
  const outbox = new Outbox(store);
  const sync = new SyncService({
    local: localMedications,
    localDoseLogs,
    remoteFor: (ownerId) => new RemoteMedicationRepository(rows, ownerId, () => NOW),
    api: rows,
    outbox,
    store,
    reminders: new NotificationService(deviceNotifications().api, 'ios', () => NOW),
  });
  sync.setOwner(OWNER);
  if (enabled) sync.start();
  const isEnabled = () => sync.isEnabled();
  const medications = new OfflineFirstMedicationRepository(
    localMedications,
    outbox,
    isEnabled,
    () => NOW,
  );
  const doseLogs = new OfflineFirstDoseLogRepository(
    localDoseLogs,
    localMedications,
    outbox,
    isEnabled,
  );
  const run = jest.spyOn(sync, 'run');
  /** Bekleyen birleştirme süresini geçirir ve başlayan eşitlemenin bitmesini bekler. */
  const settle = async () => {
    await jest.advanceTimersByTimeAsync(SyncService.COALESCE_MS);
    await Promise.all(run.mock.results.map((result) => result.value));
  };
  return { rows, outbox, sync, medications, doseLogs, run, settle };
}

const taken = { ...medication, stock: 9 };
const changes: [string, (deps: Awaited<ReturnType<typeof setup>>) => Promise<void>][] = [
  ['doz onayı', ({ doseLogs }) => doseLogs.recordDose(log, taken)],
  ['doz atlama', ({ doseLogs }) => doseLogs.recordDose({ ...log, status: 'skipped' }, medication)],
  [
    'geri alma',
    async ({ doseLogs, settle }) => {
      await doseLogs.recordDose(log, taken);
      await settle();
      await doseLogs.removeDose(log, medication);
    },
  ],
  ['ilaç ekleme', ({ medications }) => medications.add(makeMedication({ id: 'ilac2' }))],
  ['ilaç düzenleme', ({ medications }) => medications.update({ ...medication, name: 'Yeni' })],
  ['ilaç silme', ({ medications }) => medications.remove('ilac1')],
];

describe('SyncService: değişiklikten hemen sonra eşitleme', () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it.each(changes)(
    '%s kuyruğa girince kısa süre içinde kendiliğinden gönderilir',
    async (_, change) => {
      const deps = await setup();
      await change(deps);
      deps.run.mockClear();

      await deps.settle();

      expect(deps.run).toHaveBeenCalledTimes(1);
      expect(await deps.outbox.entries()).toEqual([]);
    },
  );

  it('onaydan sonra eşitleme çalışır: doz sunucuya ulaşır', async () => {
    const { rows, doseLogs, run, settle } = await setup();
    await doseLogs.recordDose(log, taken);
    expect(run).not.toHaveBeenCalled();

    await settle();

    expect(rows.doses).toEqual([{ log, amount: 1 }]);
  });

  it('art arda değişiklikler tek eşitlemede birleşir', async () => {
    const { medications, doseLogs, run, settle } = await setup();
    await doseLogs.recordDose(log, taken);
    await jest.advanceTimersByTimeAsync(SyncService.COALESCE_MS / 2);
    await medications.update({ ...taken, name: 'Yeni' });
    await medications.add(makeMedication({ id: 'ilac2' }));

    await settle();

    expect(run).toHaveBeenCalledTimes(1);
  });

  it('eşitleme sürerken gelen değişiklik, o bitince ayrıca gönderilir', async () => {
    const { rows, outbox, medications, doseLogs, run, settle } = await setup();
    let release!: () => void;
    const recordDose = rows.recordDose.bind(rows);
    jest.spyOn(rows, 'recordDose').mockImplementationOnce(async (...args) => {
      await new Promise<void>((resolve) => (release = resolve));
      return recordDose(...args);
    });
    await doseLogs.recordDose(log, taken);
    await jest.advanceTimersByTimeAsync(SyncService.COALESCE_MS);

    await medications.update({ ...taken, name: 'Sürerken' });
    await jest.advanceTimersByTimeAsync(SyncService.COALESCE_MS);
    release();
    await settle();
    await settle();

    expect(run).toHaveBeenCalledTimes(2);
    expect(rows.get('ilac1')).toMatchObject({ name: 'Sürerken' });
    expect(await outbox.entries()).toEqual([]);
  });

  it('eşitleme kapalıyken (rıza yok) çalışmaz; durdurulunca bekleyen çağrı iptal olur', async () => {
    const off = await setup({ enabled: false });
    await off.medications.add(makeMedication({ id: 'ilac2' }));
    await off.settle();
    expect(off.run).not.toHaveBeenCalled();

    const stopped = await setup();
    await stopped.doseLogs.recordDose(log, taken);
    await stopped.sync.stop();
    await stopped.settle();
    expect(stopped.run).not.toHaveBeenCalled();
  });
});
