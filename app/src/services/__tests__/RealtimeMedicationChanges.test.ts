import { RealtimeMedicationChanges } from '../remote/RealtimeMedicationChanges';

/** Supabase kanalının sahtesi: dinlenen tabloları ve geri çağrıları tutar. */
function fakeDb() {
  const listeners: { table: string; filter: string; onChange: () => void }[] = [];
  const channel = {
    on(_event: string, options: { table: string; filter: string }, onChange: () => void) {
      listeners.push({ table: options.table, filter: options.filter, onChange });
      return channel;
    },
    subscribe: () => channel,
  };
  const db = { channel: jest.fn(() => channel), removeChannel: jest.fn(async () => 'ok') };
  return { db, listeners };
}

describe('RealtimeMedicationChanges', () => {
  it('kişinin ilaçları, doz kayıtları ve tahlilleri değişince haber verir', () => {
    const { db, listeners } = fakeDb();
    const onChange = jest.fn();
    new RealtimeMedicationChanges(db as never).subscribe('fatma', onChange);

    expect(listeners.map((item) => item.table).sort()).toEqual([
      'dose_logs',
      'lab_results',
      'medications',
    ]);
    for (const item of listeners) expect(item.filter).toBe('owner_id=eq.fatma');
    listeners.find((item) => item.table === 'lab_results')?.onChange();
    expect(onChange).toHaveBeenCalledTimes(1);
  });
});
