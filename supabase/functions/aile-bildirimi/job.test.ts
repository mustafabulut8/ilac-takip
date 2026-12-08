// deno test supabase/functions/aile-bildirimi
import { assertEquals, assertStringIncludes } from 'jsr:@std/assert@1';

import {
  AlertDispatcher,
  EmailChannel,
  PanelChannel,
} from '../_shared/kurallar/domain/server-rules.ts';
import {
  runFamilyAlertJob,
  type AlertJobDb,
  type DeliveryRow,
  type InsertedAlert,
  type RecipientRow,
} from './job.ts';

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

const RECIPIENT: RecipientRow = {
  caregiver_id: 'aile-b',
  email: 'aile@ornek.com',
  email_alerts: true,
  linked_at: '2026-12-01T00:00:00Z',
  emails_today: 0,
};

function setup(timeZone: string, recipients: RecipientRow[] = [RECIPIENT]) {
  const existing = new Set<string>();
  const alerts: InsertedAlert[] = [];
  const deliveries: DeliveryRow[] = [];
  const sent: { to: string; subject: string; text: string }[] = [];
  const db: AlertJobDb = {
    patients: () =>
      Promise.resolve({
        data: [
          {
            patient_id: 'hasta-a',
            name: 'Ayşe Yılmaz',
            time_zone: timeZone,
            since: '2026-12-05T00:00:00Z',
            last_synced_at: '2026-12-05T04:12:00Z',
          },
        ],
        error: null,
      }),
    medications: () => Promise.resolve({ data: [MEDICATION_ROW], error: null }),
    doseLogs: () => Promise.resolve({ data: [], error: null }),
    insertAlerts: (rows) => {
      const fresh = rows
        .filter((row) => !existing.has(`${row.dose_id}:${row.kind}`))
        .map((row, index) => ({ ...row, id: `uyari${alerts.length + index + 1}` }));
      for (const row of fresh) existing.add(`${row.dose_id}:${row.kind}`);
      alerts.push(...fresh);
      return Promise.resolve({ data: fresh, error: null });
    },
    recentAlerts: () => Promise.resolve({ data: alerts, error: null }),
    deliveriesOf: (alertIds) =>
      Promise.resolve({
        data: deliveries.filter((row) => alertIds.includes(row.alert_id)),
        error: null,
      }),
    recipients: () => Promise.resolve({ data: recipients, error: null }),
    saveDeliveries: (rows) => {
      deliveries.push(...rows);
      return Promise.resolve({ data: null, error: null });
    },
  };
  const dispatcher = new AlertDispatcher([
    new PanelChannel(),
    new EmailChannel({ send: (message) => Promise.resolve(void sent.push(message)) }),
  ]);
  return { db, dispatcher, alerts, deliveries, sent };
}

const NOW = new Date('2026-12-05T05:31:00Z');

Deno.test(
  'İstanbul 08:31: uyarı bir kez yazılır, panel ve e-posta gider; ikinci çalışmada tekrar etmez',
  async () => {
    const { db, dispatcher, alerts, deliveries, sent } = setup('Europe/Istanbul');

    assertEquals(await runFamilyAlertJob(db, dispatcher, NOW), {
      patients: 1,
      inserted: 1,
      deliveries: 2,
      emailErrors: 0,
      failed: 0,
    });
    assertEquals(alerts[0]?.scheduled_at, '2026-12-05T05:00:00.000Z');
    assertEquals(
      deliveries.map((row) => row.channel),
      ['panel', 'email'],
    );
    assertEquals(sent[0]?.subject, 'İlaç hatırlatması: Ayşe Yılmaz');
    // Saatler hastanın saat dilimiyle yazılır.
    assertStringIncludes(
      sent[0]?.text ?? '',
      "Ayşe Yılmaz'ın 08:00 Aspirin dozu 08:30'a kadar uygulamada işaretlenmedi. Telefon en son 07:12'de bağlandı.",
    );

    const again = await runFamilyAlertJob(db, dispatcher, NOW);
    assertEquals([again.inserted, again.deliveries, sent.length], [0, 0, 1]);
  },
);

Deno.test('Famagusta (kışın UTC+2) aynı anda 07:31: olay yok', async () => {
  const { db, dispatcher } = setup('Asia/Famagusta');
  assertEquals((await runFamilyAlertJob(db, dispatcher, NOW)).inserted, 0);
});

Deno.test(
  'bağlantıdan önceki doz o aile üyesine gitmez; e-postası kapalı olana yalnızca panel',
  async () => {
    const { db, dispatcher, deliveries } = setup('Europe/Istanbul', [
      { ...RECIPIENT, caregiver_id: 'yeni', linked_at: '2026-12-05T05:10:00Z' },
      { ...RECIPIENT, caregiver_id: 'kapali', email_alerts: false },
    ]);
    await runFamilyAlertJob(db, dispatcher, NOW);
    assertEquals(
      deliveries.map((row) => `${row.caregiver_id}:${row.channel}`),
      ['kapali:panel'],
    );
  },
);

Deno.test('bir hastanın hatası görevi durdurmaz', async () => {
  const { db, dispatcher } = setup('Europe/Istanbul');
  db.medications = () => Promise.resolve({ data: null, error: { message: 'bağlantı' } });
  assertEquals((await runFamilyAlertJob(db, dispatcher, NOW)).failed, 1);
});

Deno.test('atlanan doz: panele bilgi uyarısı yazılır, e-posta gitmez', async () => {
  const { db, dispatcher, alerts, deliveries, sent } = setup('Europe/Istanbul');
  db.doseLogs = () =>
    Promise.resolve({
      data: [
        {
          id: 'ilac1_2026-12-05_08:00',
          medication_id: 'ilac1',
          scheduled_date: '2026-12-05',
          scheduled_time: '08:00',
          taken_at: '2026-12-05T05:10:00Z',
          status: 'skipped',
        },
      ],
      error: null,
    });
  await runFamilyAlertJob(db, dispatcher, NOW);
  assertEquals(
    alerts.map((row) => [row.kind, row.taken_at]),
    [['skipped', null]],
  );
  assertEquals(
    deliveries.map((row) => row.channel),
    ['panel'],
  );
  assertEquals(sent.length, 0);
});

Deno.test(
  'hatırlatması kapalı ya da sessiz ilaçta da kaçırılan doz aileye bildirilir (ADR-045)',
  async () => {
    for (const reminder of ['off', 'silent']) {
      const { db, dispatcher, alerts, sent } = setup('Europe/Istanbul');
      db.medications = () =>
        Promise.resolve({ data: [{ ...MEDICATION_ROW, reminder }], error: null });
      const result = await runFamilyAlertJob(db, dispatcher, NOW);
      assertEquals([result.inserted, alerts.length, sent.length], [1, 1, 1]);
    }
  },
);
