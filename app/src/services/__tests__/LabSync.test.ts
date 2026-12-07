import type { LabResult } from '@/models';
import { MemoryKeyValueStore } from '@/test-utils/fakes';
import {
  FakeLabFiles,
  FakeLabRows,
  makeLab,
  makeLabFile,
  MemoryLabResults,
} from '@/test-utils/lab-fakes';
import { toLabRow } from '@/validation/lab-rows';

import { LabSync } from '../LabSync';
import { Outbox } from '../Outbox';
import { RemoteLabResultRepository } from '../RemoteLabResultRepository';

const OWNER = 'sahip';
const DAY = 24 * 60 * 60 * 1000;

function setup(localLabs: LabResult[] = []) {
  let now = new Date('2026-12-07T09:00:00.000Z');
  const clock = () => now;
  const store = new MemoryKeyValueStore();
  const outbox = new Outbox(store);
  const local = new MemoryLabResults();
  local.items = localLabs;
  const rows = new FakeLabRows();
  const device = new FakeLabFiles();
  const sweeps: [string, string[]][] = [];
  const files = {
    sweep: jest.fn(async (ownerId: string, active: ReadonlySet<string>) => {
      sweeps.push([ownerId, [...active].sort()]);
      return 0;
    }),
  };
  const labSync = new LabSync({
    local,
    remoteFor: (ownerId) => new RemoteLabResultRepository(rows, ownerId, clock),
    rows,
    files,
    device,
    outbox,
    store,
    now: clock,
  });
  const changes: LabResult[][] = [];
  labSync.subscribe((labs) => changes.push(labs));
  const advance = (ms: number) => {
    now = new Date(now.getTime() + ms);
  };
  return { store, outbox, local, rows, device, sweeps, labSync, changes, advance };
}

const onServer = makeLabFile('a-1', { path: 'sahip/a/a-1.jpg', thumbPath: 'sahip/a/a-1-k.jpg' });

describe('LabSync: gönderme', () => {
  it('kuyruktaki tahlilin telefondaki son hâlini gönderir; silmeyi yapıldığı anla gönderir', async () => {
    const { rows, labSync } = setup([makeLab('a', { title: 'Son hâl' })]);
    await labSync.send(OWNER, { kind: 'labResult', id: 'a' });
    expect(rows.rows.get('a')).toMatchObject({ owner_id: OWNER, title: 'Son hâl' });
    await labSync.send(OWNER, {
      kind: 'labResultDeleted',
      id: 'a',
      at: '2026-12-07T08:30:00.000Z',
    });
    expect(rows.rows.get('a')).toMatchObject({ deleted_at: '2026-12-07T08:30:00.000Z' });
  });

  it('telefonda bu arada silinmiş tahlil için satır gönderilmez', async () => {
    const { rows, labSync } = setup();
    await labSync.send(OWNER, { kind: 'labResult', id: 'yok' });
    expect(rows.rows.size).toBe(0);
  });

  it('eski sürüm atlanırsa telefon sunucudaki hâle geçer; telefondaki dosya korunur', async () => {
    const mine = makeLab('a', { title: 'Telefondaki', files: [onServer] });
    const { rows, local, labSync, changes } = setup([mine]);
    rows.familyWrite(
      toLabRow({ ...mine, title: 'Aile düzeltti', updatedAt: '2026-12-05T00:00:00.000Z' }, OWNER),
    );
    await labSync.send(OWNER, { kind: 'labResult', id: 'a' });
    expect(local.items[0]).toMatchObject({
      title: 'Aile düzeltti',
      files: [expect.objectContaining({ fileName: 'a-1.jpg', path: 'sahip/a/a-1.jpg' })],
    });
    expect(changes.at(-1)?.[0]?.title).toBe('Aile düzeltti');
  });

  it('silinmesi gönderilen tahlil sunucuda hiç yoksa hata vermez', async () => {
    const { labSync } = setup();
    await expect(
      labSync.send(OWNER, { kind: 'labResultDeleted', id: 'yok', at: 'x' }),
    ).resolves.toBeUndefined();
  });

  it('ağ hatası fırlatılır (giriş kuyrukta kalsın)', async () => {
    const { rows, labSync } = setup([makeLab('a')]);
    rows.offline = true;
    await expect(labSync.send(OWNER, { kind: 'labResult', id: 'a' })).rejects.toThrow('ağ yok');
  });
});

describe('LabSync: alma', () => {
  it('aileden gelen tahlil telefona yalnızca kayıt bilgisiyle iner; imleç saklanır', async () => {
    const { rows, local, labSync, changes, store } = setup();
    rows.familyWrite({
      ...toLabRow(makeLab('b', { files: [onServer] }), OWNER),
      created_by: 'aile',
    });
    await labSync.pull(OWNER);
    expect(local.items).toEqual([
      expect.objectContaining({
        id: 'b',
        createdBy: 'aile',
        files: [expect.objectContaining({ fileName: '', path: 'sahip/a/a-1.jpg' })],
      }),
    ]);
    expect(changes).toHaveLength(1);
    expect(store.data.get('labSyncState')).toContain(OWNER);
    await labSync.pull(OWNER);
    expect(changes).toHaveLength(1);
  });

  it('kendi gönderdiği tahlil geri gelince telefondaki dosya adları ve yollar birleşir', async () => {
    const mine = makeLab('a');
    const { rows, local, labSync, changes } = setup([mine]);
    rows.familyWrite(toLabRow({ ...mine, files: [{ ...mine.files[0]!, ...onServer }] }, OWNER));
    await labSync.pull(OWNER);
    expect(local.items[0]?.files[0]).toMatchObject({
      fileName: 'a-1.jpg',
      thumbFile: 'a-1-k.jpg',
      path: 'sahip/a/a-1.jpg',
    });
    expect(changes).toHaveLength(1);
  });

  it('başka yerde silinen tahlil telefondan ve dosyalarıyla kaldırılır', async () => {
    const mine = makeLab('a', { files: [onServer] });
    const { rows, local, device, labSync } = setup([mine]);
    rows.familyWrite(toLabRow(mine, OWNER));
    await rows.softDelete('a', '2026-12-06T00:00:00.000Z');
    await labSync.pull(OWNER);
    expect(local.items).toEqual([]);
    expect(device.removedLabs).toEqual(['a']);
  });

  it('başka yerde kaldırılan sayfanın telefondaki dosyası silinir', async () => {
    const second = makeLabFile('a-2', { path: 'sahip/a/a-2.jpg', thumbPath: 'sahip/a/a-2-k.jpg' });
    const mine = makeLab('a', { files: [onServer, second] });
    const { rows, local, device, labSync } = setup([mine]);
    rows.familyWrite(
      toLabRow({ ...mine, files: [onServer], updatedAt: '2026-12-05T00:00:00.000Z' }, OWNER),
    );
    await labSync.pull(OWNER);
    expect(local.items[0]?.files.map((file) => file.id)).toEqual(['a-1']);
    expect(device.removed).toEqual(['a/a-2.jpg', 'a/a-2-k.jpg']);
  });

  it('kuyrukta bekleyen ya da telefonda daha yeni olan tahlil ezilmez', async () => {
    const mine = makeLab('a', { title: 'Yeni', updatedAt: '2026-12-06T00:00:00.000Z' });
    const pendingLab = makeLab('b', { title: 'Bekleyen' });
    const { rows, local, outbox, labSync } = setup([mine, pendingLab]);
    rows.familyWrite(
      toLabRow({ ...mine, title: 'Eski', updatedAt: '2026-12-01T00:00:00.000Z' }, OWNER),
    );
    rows.familyWrite(toLabRow({ ...pendingLab, title: 'Sunucu' }, OWNER));
    await outbox.enqueue({ kind: 'labResult', id: 'b' });
    await labSync.pull(OWNER);
    expect(local.items.map((lab) => lab.title)).toEqual(['Yeni', 'Bekleyen']);
  });
});

describe('LabSync: kuyruğa alma ve süpürme', () => {
  it('rıza sonradan verilince telefondaki bütün tahliller kuyruğa girer', async () => {
    const { outbox, labSync } = setup([makeLab('a'), makeLab('b')]);
    await labSync.enqueueAll();
    expect(await outbox.entries()).toEqual([
      { kind: 'labResult', id: 'a' },
      { kind: 'labResult', id: 'b' },
    ]);
  });

  it('rıza geri alınıp yeniden verilince telefondaki dosyaların eski sunucu yolları silinir (yeniden yüklensin)', async () => {
    const old = makeLabFile('a-1', { path: 'sahip/a/a-1.jpg', thumbPath: 'sahip/a/a-1-k.jpg' });
    const serverOnly = makeLabFile('a-2', { fileName: '', thumbFile: '', path: 'sahip/a/a-2.jpg' });
    const { local, labSync } = setup([makeLab('a', { files: [old, serverOnly] })]);
    await labSync.enqueueAll();
    expect(local.items[0]?.files.map((file) => [file.id, file.path, file.thumbPath])).toEqual([
      ['a-1', '', ''],
      ['a-2', 'sahip/a/a-2.jpg', ''],
    ]);
  });

  it('günde en fazla bir kez süpürür; telefondaki ve kuyruktaki tahliller canlı sayılır', async () => {
    const { outbox, sweeps, labSync, advance } = setup([makeLab('a')]);
    await outbox.enqueue({ kind: 'labResultDeleted', id: 'b', at: 'x' });
    await labSync.sweepIfDue(OWNER);
    await labSync.sweepIfDue(OWNER);
    expect(sweeps).toEqual([[OWNER, ['a', 'b']]]);
    advance(DAY + 1);
    await labSync.sweepIfDue(OWNER);
    expect(sweeps).toHaveLength(2);
  });

  it('başka hesaba geçilince süpürme o hesap için yeniden yapılır', async () => {
    const { sweeps, labSync } = setup();
    await labSync.sweepIfDue(OWNER);
    await labSync.sweepIfDue('baska');
    expect(sweeps.map(([owner]) => owner)).toEqual([OWNER, 'baska']);
  });
});

describe('LabSync: gönderilmemiş tahliller ("Gönderilmedi" işareti)', () => {
  it('kuyrukta bekleyen tahlil kimliklerini verir; kuyruk değişince yenisini bildirir', async () => {
    const { outbox, labSync } = setup();
    const seen: string[][] = [];
    const stop = labSync.subscribePending((ids) => seen.push([...ids]));
    await outbox.enqueue({ kind: 'labResult', id: 'a' });
    expect(await labSync.pendingIds()).toEqual(new Set(['a']));
    await outbox.remove({ kind: 'labResult', id: 'a' });
    await new Promise<void>((resolve) => setImmediate(() => resolve()));
    expect(seen).toEqual([['a'], []]);
    stop();
  });
});
