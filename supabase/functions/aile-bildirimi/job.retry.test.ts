// Dağıtımın kaldığı yerden sürmesi (ADR-034): görev uyarıyı yazıp dağıtmadan çökerse veya
// e-posta başarısız olursa sonraki çalışmada tamamlanır; e-posta en fazla 3 kez denenir.
import { assertEquals } from 'jsr:@std/assert@1';

import {
  AlertDispatcher,
  EmailChannel,
  PanelChannel,
} from '../_shared/kurallar/domain/server-rules.ts';
import { runFamilyAlertJob, type AlertJobDb, type DeliveryRow, type InsertedAlert } from './job.ts';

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

const NOW = new Date('2026-12-05T05:31:00Z');

/** Bellekte family_alerts ve alert_deliveries; unique kısıtlar sunucudaki gibi. */
function setup() {
  const alerts: (InsertedAlert & { created_at: string })[] = [];
  const deliveries = new Map<string, DeliveryRow>();
  const state = { crashOnDeliver: false, emailFails: false, sent: 0, now: NOW };
  const db: AlertJobDb = {
    patients: () =>
      Promise.resolve({
        data: [
          {
            patient_id: 'hasta-a',
            name: 'Ayşe Yılmaz',
            time_zone: 'Europe/Istanbul',
            since: '2026-12-05T00:00:00Z',
            last_synced_at: null,
          },
        ],
        error: null,
      }),
    medications: () => Promise.resolve({ data: [MEDICATION_ROW], error: null }),
    doseLogs: () => Promise.resolve({ data: [], error: null }),
    insertAlerts: (rows) => {
      const fresh = rows
        .filter((row) => !alerts.some((a) => a.dose_id === row.dose_id && a.kind === row.kind))
        .map((row) => ({
          ...row,
          id: `uyari${alerts.length + 1}`,
          created_at: state.now.toISOString(),
        }));
      alerts.push(...fresh);
      return Promise.resolve({ data: fresh, error: null });
    },
    recentAlerts: (_patientId, since) =>
      Promise.resolve({
        data: alerts.filter((alert) => Date.parse(alert.created_at) >= Date.parse(since)),
        error: null,
      }),
    deliveriesOf: (alertIds) =>
      Promise.resolve({
        data: [...deliveries.values()].filter((row) => alertIds.includes(row.alert_id)),
        error: null,
      }),
    recipients: () => {
      // Uyarılar yazıldı, dağıtıma geçilirken görev çöktü.
      if (state.crashOnDeliver) throw new Error('fonksiyon zaman aşımına uğradı');
      return Promise.resolve({
        data: [
          {
            caregiver_id: 'aile-b',
            email: 'aile@ornek.com',
            email_alerts: true,
            linked_at: '2026-12-01T00:00:00Z',
            emails_today: 0,
          },
        ],
        error: null,
      });
    },
    saveDeliveries: (rows) => {
      for (const row of rows)
        deliveries.set(`${row.alert_id}:${row.caregiver_id}:${row.channel}`, row);
      return Promise.resolve({ data: null, error: null });
    },
  };
  const dispatcher = new AlertDispatcher([
    new PanelChannel(),
    new EmailChannel({
      send: () => {
        if (state.emailFails) return Promise.reject(new Error('Resend 500'));
        state.sent += 1;
        return Promise.resolve();
      },
    }),
  ]);
  const run = () => runFamilyAlertJob(db, dispatcher, state.now);
  const rowOf = (channel: string) => deliveries.get(`uyari1:aile-b:${channel}`);
  return { state, run, rowOf, alerts };
}

Deno.test('uyarı yazılıp dağıtılmadan çökerse sonraki çalışmada dağıtılır', async () => {
  const { state, run, rowOf, alerts } = setup();
  state.crashOnDeliver = true;
  await run();
  assertEquals([alerts.length, rowOf('panel')], [1, undefined]);

  state.crashOnDeliver = false;
  await run();
  assertEquals(rowOf('panel')?.error, null);
  assertEquals(rowOf('email')?.error, null);
  // Sonraki çalışmalar yeniden göndermez.
  await run();
  assertEquals(state.sent, 1);
});

Deno.test(
  'başarısız e-posta sonraki çalışmada yeniden denenir; başarıda hata silinir',
  async () => {
    const { state, run, rowOf } = setup();
    state.emailFails = true;
    await run();
    assertEquals([rowOf('email')?.error, rowOf('email')?.attempts], ['Resend 500', 1]);

    state.emailFails = false;
    await run();
    assertEquals([rowOf('email')?.error, rowOf('email')?.attempts, state.sent], [null, 2, 1]);
    assertEquals(rowOf('panel')?.attempts, 1);
  },
);

Deno.test('e-posta en fazla 3 kez denenir', async () => {
  const { state, run, rowOf } = setup();
  state.emailFails = true;
  for (let index = 0; index < 5; index += 1) await run();
  assertEquals([rowOf('email')?.error, rowOf('email')?.attempts], ['Resend 500', 3]);
});

Deno.test('6 saatten eski uyarı yeniden dağıtılmaz', async () => {
  const { state, run, rowOf } = setup();
  state.crashOnDeliver = true;
  await run();
  state.crashOnDeliver = false;
  state.now = new Date(NOW.getTime() + 7 * 60 * 60 * 1000);
  await run();
  assertEquals(rowOf('panel'), undefined);
});
