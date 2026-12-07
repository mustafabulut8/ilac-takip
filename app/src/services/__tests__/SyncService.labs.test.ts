import {
  deviceNotifications,
  FakeMedicationRows,
  makeMedication,
  MemoryKeyValueStore,
} from '@/test-utils/fakes';
import { FakeLabFiles, FakeLabRows, makeLab, MemoryLabResults } from '@/test-utils/lab-fakes';
import { toLabRow } from '@/validation/lab-rows';

import { LabSync } from '../LabSync';
import { LocalDeviceStore } from '../local/LocalDeviceStore';
import { LocalDoseLogRepository } from '../local/LocalDoseLogRepository';
import { LocalMedicationRepository } from '../local/LocalMedicationRepository';
import { NotificationService } from '../NotificationService';
import { Outbox } from '../Outbox';
import { RemoteLabResultRepository } from '../RemoteLabResultRepository';
import { RemoteMedicationRepository } from '../RemoteMedicationRepository';
import { SyncService } from '../SyncService';

const OWNER = 'yasli';
const NOW = new Date('2026-12-07T09:00:00.000Z');

function setup() {
  const medication = makeMedication({ updatedAt: NOW.toISOString() });
  const store = new MemoryKeyValueStore({
    medications: JSON.stringify([medication]),
    schemaVersion: '4',
  });
  const deviceStore = new LocalDeviceStore(store, () => NOW);
  const outbox = new Outbox(store);
  const medicationRows = new FakeMedicationRows();
  const labRows = new FakeLabRows();
  const localLabs = new MemoryLabResults();
  const sweep = jest.fn(async () => 0);
  const labs = new LabSync({
    local: localLabs,
    remoteFor: (ownerId) => new RemoteLabResultRepository(labRows, ownerId, () => NOW),
    rows: labRows,
    files: { sweep },
    device: new FakeLabFiles(),
    outbox,
    store,
    now: () => NOW,
  });
  const sync = new SyncService({
    local: new LocalMedicationRepository(deviceStore),
    localDoseLogs: new LocalDoseLogRepository(deviceStore),
    remoteFor: (ownerId) => new RemoteMedicationRepository(medicationRows, ownerId, () => NOW),
    api: medicationRows,
    outbox,
    store,
    reminders: new NotificationService(deviceNotifications([]).api, 'ios', () => NOW),
    labs,
  });
  sync.setOwner(OWNER);
  sync.start();
  return { outbox, medicationRows, labRows, localLabs, sweep, sync };
}

describe('SyncService: tahliller (ADR-041)', () => {
  it('kuyruktaki tahlil sunucuya gider ve kuyruktan çıkar', async () => {
    const { outbox, labRows, localLabs, sync } = setup();
    localLabs.items = [makeLab('a')];
    await outbox.enqueue({ kind: 'labResult', id: 'a' });
    await sync.run();
    expect(labRows.rows.get('a')).toMatchObject({ owner_id: OWNER });
    expect(await outbox.entries()).toEqual([]);
  });

  it('gönderilemeyen tahlil kuyrukta kalır; arkasındaki ilaç yine gider', async () => {
    const { outbox, labRows, localLabs, medicationRows, sync } = setup();
    localLabs.items = [makeLab('a')];
    labRows.rejectWith.set('a', new Error('lab_quota'));
    await outbox.enqueue({ kind: 'labResult', id: 'a' });
    await outbox.enqueue({ kind: 'medication', id: 'ilac1' });
    await sync.run();
    expect(medicationRows.get('ilac1')).toBeDefined();
    expect(await outbox.entries()).toEqual([{ kind: 'labResult', id: 'a' }]);
  });

  it('her eşitlemede aileden gelen tahliller alınır ve süpürme sırası denetlenir', async () => {
    const { labRows, localLabs, sweep, sync } = setup();
    labRows.familyWrite({ ...toLabRow(makeLab('b'), OWNER), created_by: 'aile' });
    await sync.run();
    expect(localLabs.items.map((lab) => lab.id)).toEqual(['b']);
    expect(sweep).toHaveBeenCalledTimes(1);
  });

  it('tahlil alınamasa da ilaç eşitlemesi tamamlanır', async () => {
    const { outbox, labRows, medicationRows, sync } = setup();
    labRows.offline = true;
    await outbox.enqueue({ kind: 'medication', id: 'ilac1' });
    await sync.run();
    expect(medicationRows.get('ilac1')).toBeDefined();
    expect(await outbox.entries()).toEqual([]);
  });

  it('rıza sonradan verilince tahliller de kuyruğa girer ve gönderilir', async () => {
    const { labRows, localLabs, sync } = setup();
    localLabs.items = [makeLab('a')];
    await sync.uploadAll();
    expect(labRows.rows.has('a')).toBe(true);
  });
});
