// deno test supabase/functions/aile-bildirimi
import { assertEquals } from 'jsr:@std/assert@1';

import { runFamilyAlertJob, type AlertJobDb, type AlertRow } from './job.ts';

const MEDICATION_ROW = {
  id: 'ilac1',
  owner_id: 'hasta-a',
  name: 'Aspirin',
  dose: '100 mg',
  form: 'tablet',
  amount: 1,
  unit: 'tablet',
  location: '',
  meal_timing: 'farketmez',
  times: ['08:00'],
  schedule: { kind: 'daily' },
  duration: { kind: 'continuous' },
  start_date: '2026-01-01',
  past_plans: [],
  stock: 10,
  low_stock_threshold: 5,
  marked_low: false,
  photo_path: null,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
  deleted_at: null,
};

function fakeDb(timeZone: string, existing = new Set<string>()) {
  const inserted: AlertRow[] = [];
  const db: AlertJobDb = {
    patients: () =>
      Promise.resolve({
        data: [{ patient_id: 'hasta-a', time_zone: timeZone, since: '2026-12-05T00:00:00Z' }],
        error: null,
      }),
    medications: () => Promise.resolve({ data: [MEDICATION_ROW], error: null }),
    doseLogs: () => Promise.resolve({ data: [], error: null }),
    insertAlerts: (rows) => {
      const fresh = rows.filter((row) => !existing.has(`${row.dose_id}:${row.kind}`));
      for (const row of fresh) existing.add(`${row.dose_id}:${row.kind}`);
      inserted.push(...fresh);
      return Promise.resolve({
        data: fresh.map((_, index) => ({ id: String(index) })),
        error: null,
      });
    },
  };
  return { db, inserted, existing };
}

Deno.test(
  'İstanbul 08:31: kaçırılan doz bir kez yazılır; ikinci çalışmada yeniden yazılmaz',
  async () => {
    const now = new Date('2026-12-05T05:31:00Z');
    const { db, inserted } = fakeDb('Europe/Istanbul');

    assertEquals(await runFamilyAlertJob(db, now), { patients: 1, inserted: 1, failed: 0 });
    assertEquals(inserted[0]?.dose_id, 'ilac1_2026-12-05_08:00');
    assertEquals(inserted[0]?.scheduled_at, '2026-12-05T05:00:00.000Z');
    assertEquals(await runFamilyAlertJob(db, now), { patients: 1, inserted: 0, failed: 0 });
  },
);

Deno.test('Famagusta (kışın UTC+2) aynı anda 07:31: olay yok', async () => {
  const { db } = fakeDb('Asia/Famagusta');
  assertEquals(await runFamilyAlertJob(db, new Date('2026-12-05T05:31:00Z')), {
    patients: 1,
    inserted: 0,
    failed: 0,
  });
});

Deno.test('bir hastanın hatası görevi durdurmaz', async () => {
  const { db } = fakeDb('Europe/Istanbul');
  db.medications = () => Promise.resolve({ data: null, error: { message: 'bağlantı' } });
  assertEquals(await runFamilyAlertJob(db, new Date('2026-12-05T05:31:00Z')), {
    patients: 1,
    inserted: 0,
    failed: 1,
  });
});
