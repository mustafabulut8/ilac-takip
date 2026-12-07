import { makeLab, MemoryLabResults } from '@/test-utils/lab-fakes';
import { MemoryKeyValueStore } from '@/test-utils/fakes';

import { isLabEntry, OfflineFirstLabResultRepository, Outbox } from '../Outbox';

const NOW = new Date('2026-12-07T09:00:00.000Z');

function setup({ enabled = true } = {}) {
  const outbox = new Outbox(new MemoryKeyValueStore());
  const local = new MemoryLabResults();
  const labs = new OfflineFirstLabResultRepository(
    local,
    outbox,
    () => enabled,
    () => NOW,
  );
  return { outbox, local, labs };
}

describe('Outbox: tahliller (ADR-041)', () => {
  it('aynı tahlilin değişiklikleri tek girişte birleşir; silme değişikliğin yerini alır', async () => {
    const { outbox } = setup();
    await outbox.enqueue({ kind: 'labResult', id: 'a' });
    await outbox.enqueue({ kind: 'labResult', id: 'b' });
    await outbox.enqueue({ kind: 'labResult', id: 'a' });
    await outbox.enqueue({ kind: 'labResultDeleted', id: 'b', at: NOW.toISOString() });
    expect(await outbox.entries()).toEqual([
      { kind: 'labResult', id: 'a' },
      { kind: 'labResultDeleted', id: 'b', at: NOW.toISOString() },
    ]);
  });

  it('tahlil girişi ayırt edilir', () => {
    expect(isLabEntry({ kind: 'labResult', id: 'a' })).toBe(true);
    expect(isLabEntry({ kind: 'labResultDeleted', id: 'a', at: 'x' })).toBe(true);
    expect(isLabEntry({ kind: 'medication', id: 'a' })).toBe(false);
  });

  it('aynı kimlikli ilaç ve tahlil birbirini ezmez', async () => {
    const { outbox } = setup();
    await outbox.enqueue({ kind: 'medication', id: 'x' });
    await outbox.enqueue({ kind: 'labResult', id: 'x' });
    expect(await outbox.entries()).toHaveLength(2);
    expect(await outbox.hasPendingMedication('x')).toBe(true);
  });

  it('bekleyen tahlil kimlikleri (silme dahil); "Gönderilmedi" işareti ve süpürme için', async () => {
    const { outbox } = setup();
    await outbox.enqueue({ kind: 'labResult', id: 'a' });
    await outbox.enqueue({ kind: 'labResultDeleted', id: 'b', at: NOW.toISOString() });
    await outbox.enqueue({ kind: 'medication', id: 'c' });
    expect(await outbox.pendingLabIds()).toEqual(new Set(['a', 'b']));
  });
});

describe('Outbox.onChange ("Gönderilmedi" işareti için)', () => {
  it('ekleme ve çıkarmadan sonra haber verir; dinleme bırakılabilir', async () => {
    const { outbox } = setup();
    const listener = jest.fn();
    const stop = outbox.onChange(listener);
    await outbox.enqueue({ kind: 'labResult', id: 'a' });
    await outbox.remove({ kind: 'labResult', id: 'a' });
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    await outbox.enqueue({ kind: 'labResult', id: 'b' });
    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe('OfflineFirstLabResultRepository (önce telefon, sonra kuyruk)', () => {
  it('kaydetme ve silme telefona yazılır ve kuyruğa girer', async () => {
    const { outbox, local, labs } = setup();
    await labs.save(makeLab('a'));
    expect((await labs.load()).items.map((lab) => lab.id)).toEqual(['a']);
    await labs.remove('a');
    expect(local.items).toEqual([]);
    expect(await outbox.entries()).toEqual([
      { kind: 'labResultDeleted', id: 'a', at: NOW.toISOString() },
    ]);
  });

  it('eşitleme kapalıysa (rıza yok) kuyruk büyümez', async () => {
    const { outbox, local, labs } = setup({ enabled: false });
    await labs.save(makeLab('a'));
    expect(local.items).toHaveLength(1);
    expect(await outbox.entries()).toEqual([]);
  });

  it('telefona yazılamazsa kuyruğa da girmez', async () => {
    const { outbox, local, labs } = setup();
    local.failSave = true;
    await expect(labs.save(makeLab('a'))).rejects.toThrow('yazma hatası');
    expect(await outbox.entries()).toEqual([]);
  });
});
