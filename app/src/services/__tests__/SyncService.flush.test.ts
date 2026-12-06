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
import { Outbox } from '../Outbox';
import { RemoteMedicationRepository } from '../RemoteMedicationRepository';
import { SyncService } from '../SyncService';

const NOW = new Date(2026, 11, 6, 15, 0);
const log = {
  id: 'ilac1_2026-12-06_19:00',
  medicationId: 'ilac1',
  date: '2026-12-06',
  time: '19:00',
  takenAt: NOW.toISOString(),
};

function setup({ enabled = true } = {}) {
  const store = new MemoryKeyValueStore({
    medications: JSON.stringify([makeMedication()]),
    schemaVersion: '4',
  });
  const deviceStore = new LocalDeviceStore(store, () => NOW);
  const rows = new FakeMedicationRows();
  const outbox = new Outbox(store);
  const sync = new SyncService({
    local: new LocalMedicationRepository(deviceStore),
    localDoseLogs: new LocalDoseLogRepository(deviceStore),
    remoteFor: (ownerId) => new RemoteMedicationRepository(rows, ownerId, () => NOW),
    api: rows,
    outbox,
    store,
    reminders: new NotificationService(deviceNotifications().api, 'ios', () => NOW),
  });
  sync.setOwner('yasli');
  if (enabled) sync.start();
  return { rows, outbox, sync };
}

describe('SyncService.flush (çıkıştan önce kuyruğu boşaltma)', () => {
  afterEach(() => jest.useRealTimers());

  it('kuyruğu gönderir ve kalan kayıt sayısını (0) döner', async () => {
    const { rows, outbox, sync } = setup();
    await outbox.enqueue({ kind: 'dose', log, amount: 1 });
    expect(await sync.flush()).toBe(0);
    expect(rows.doses).toEqual([{ log, amount: 1 }]);
  });

  it('sunucu süre sınırında yanıt vermezse bekleyen sayısını döner; kayıt silinmez', async () => {
    jest.useFakeTimers();
    const { rows, outbox, sync } = setup();
    jest.spyOn(rows, 'recordDose').mockReturnValue(new Promise(() => {}));
    await outbox.enqueue({ kind: 'dose', log, amount: 1 });
    await outbox.enqueue({ kind: 'medication', id: 'ilac1' });

    const flushed = sync.flush();
    await jest.advanceTimersByTimeAsync(SyncService.FLUSH_TIMEOUT_MS);

    expect(await flushed).toBe(2);
    expect(await outbox.entries()).toHaveLength(2);
  });

  it('sunucu hata verirse bekleyen sayısını döner', async () => {
    const { rows, outbox, sync } = setup();
    jest.spyOn(rows, 'recordDose').mockRejectedValue(new Error('internet yok'));
    await outbox.enqueue({ kind: 'dose', log, amount: 1 });
    expect(await sync.flush()).toBe(1);
  });

  it('eşitleme kapalıysa göndermeden kuyruktaki sayıyı döner', async () => {
    const { rows, outbox, sync } = setup({ enabled: false });
    await outbox.enqueue({ kind: 'dose', log, amount: 1 });
    expect(await sync.flush()).toBe(1);
    expect(rows.doses).toEqual([]);
  });

  it('durdurma, yanıt vermeyen eşitlemeyi süre sınırından fazla beklemez (çıkış takılmaz)', async () => {
    jest.useFakeTimers();
    const { rows, outbox, sync } = setup();
    jest.spyOn(rows, 'recordDose').mockReturnValue(new Promise(() => {}));
    await outbox.enqueue({ kind: 'dose', log, amount: 1 });
    void sync.run();

    let stopped = false;
    void sync.stop().then(() => {
      stopped = true;
    });
    await jest.advanceTimersByTimeAsync(SyncService.FLUSH_TIMEOUT_MS);

    expect(stopped).toBe(true);
    expect(await outbox.entries()).toHaveLength(1);
  });
});
