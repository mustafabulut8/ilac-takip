import type { DoseLog } from '@/models';
import { makeMedication } from '@/test-utils/fakes';

import { ReminderPlanner } from '../ReminderPlanner';

const planner = new ReminderPlanner();
const aspirin = makeMedication({ id: 'ilac1', name: 'Aspirin', times: ['08:00', '20:00'] });
const ON = { secondReminder: true };
const ids = (reminders: { identifier: string }[]) => reminders.map((item) => item.identifier);
const log = (time: string, takenAt: Date, extra: Partial<DoseLog> = {}): DoseLog => ({
  id: `ilac1_2026-11-16_${time}`,
  medicationId: 'ilac1',
  date: '2026-11-16',
  time,
  takenAt: takenAt.toISOString(),
  ...extra,
});

describe('ReminderPlanner: ikinci hatırlatma (ADR-031)', () => {
  const now = new Date(2026, 10, 16, 7, 0);

  it('önümüzdeki 24 saatteki her doz için 30 dk sonra tek seferlik ikinci hatırlatma', () => {
    const reminders = planner.plan([aspirin], now, { doseLogs: [], ...ON });
    const second = reminders.filter((item) => item.identifier.endsWith('-t2'));

    expect(ids(second)).toEqual(['ilac1-08:00-2026-11-16-t2', 'ilac1-20:00-2026-11-16-t2']);
    expect(second[0]?.trigger).toEqual({ kind: 'date', date: new Date(2026, 10, 16, 8, 30) });
    expect(second[0]?.content).toEqual({
      title: 'Hatırlatma: Aspirin',
      body: '08:00 dozunuz henüz alınmadı. Onaylamak için dokunun.',
      data: { medicationId: 'ilac1', time: '08:00', date: '2026-11-16' },
      alert: 'sound',
      kind: 'dose',
    });
  });

  it('ayar kapalıysa veya ayar verilmezse kurulmaz', () => {
    expect(ids(planner.plan([aspirin], now, { doseLogs: [], secondReminder: false }))).toEqual([
      'ilac1-08:00',
      'ilac1-20:00',
    ]);
    expect(ids(planner.plan([aspirin], now))).toEqual(['ilac1-08:00', 'ilac1-20:00']);
  });

  it('onaylanan veya atlanan doza ikinci hatırlatma kurulmaz', () => {
    const at = new Date(2026, 10, 16, 8, 10);
    const reminders = planner.plan([aspirin], at, {
      doseLogs: [log('08:00', new Date(2026, 10, 16, 8, 5))],
      ...ON,
    });
    expect(ids(reminders).filter((id) => id.endsWith('-t2'))).toEqual([
      'ilac1-20:00-2026-11-16-t2',
    ]);

    const skipped = planner.plan([aspirin], at, {
      doseLogs: [log('20:00', at, { status: 'skipped' })],
      ...ON,
    });
    // 08:00 hâlâ bekliyor; atlanan 20:00 için ikinci hatırlatma yok.
    expect(ids(skipped).filter((id) => id.endsWith('-t2'))).toEqual(['ilac1-08:00-2026-11-16-t2']);
  });
});

describe('ReminderPlanner: erken alınan doz için "tekrar almayın" (ADR-030)', () => {
  const now = new Date(2026, 10, 16, 6, 30);

  it('doz saatinde bilgi bildirimi; o saatin tekrarlanan hatırlatması 7 gün tek tek kurulur', () => {
    const reminders = planner.plan([aspirin], now, {
      doseLogs: [log('08:00', new Date(2026, 10, 16, 6, 30))],
      ...ON,
    });

    const info = reminders.find((item) => item.identifier === 'ilac1-08:00-2026-11-16-bilgi');
    expect(info?.trigger).toEqual({ kind: 'date', date: new Date(2026, 10, 16, 8, 0) });
    expect(info?.content.title).toBe('Aspirin: tekrar almayın');
    expect(info?.content.body).toBe("Aspirin dozunu 06:30'da aldınız. Tekrar almayın.");
    // Dokununca onay sayfası açılmaz.
    expect(info?.content.data).toEqual({});
    // "İlaç vakti" sesi çalmaz (ADR-039).
    expect(info?.content.kind).toBe('info');
    expect(
      reminders.filter((item) => item !== info).every((item) => item.content.kind === 'dose'),
    ).toBe(true);

    expect(ids(reminders)).not.toContain('ilac1-08:00');
    expect(ids(reminders)).toContain('ilac1-20:00');
    expect(ids(reminders).filter((id) => /^ilac1-08:00-2026-11-\d\d$/.test(id))).toEqual(
      ['17', '18', '19', '20', '21', '22', '23'].map((day) => `ilac1-08:00-2026-11-${day}`),
    );
    expect(ids(reminders)).not.toContain('ilac1-08:00-2026-11-16-t2');
  });

  it('saati geçince plan tekrarlanan hatırlatmaya döner', () => {
    const later = new Date(2026, 10, 16, 8, 1);
    const reminders = planner.plan([aspirin], later, {
      doseLogs: [log('08:00', new Date(2026, 10, 16, 6, 30))],
      ...ON,
    });
    expect(ids(reminders)).toContain('ilac1-08:00');
    expect(ids(reminders).some((id) => id.includes('bilgi'))).toBe(false);
  });

  it('önceden atlanan dozun saatinde hatırlatma çalmaz, bilgi bildirimi de gelmez', () => {
    const reminders = planner.plan([aspirin], now, {
      doseLogs: [log('20:00', now, { status: 'skipped' })],
      ...ON,
    });
    expect(ids(reminders)).not.toContain('ilac1-20:00');
    expect(ids(reminders)).toContain('ilac1-20:00-2026-11-17');
    expect(ids(reminders).some((id) => id.includes('bilgi'))).toBe(false);
  });

  it('haftanın belirli günlerinde: o saatin haftalık hatırlatmaları da tek tek kurulur', () => {
    // 16 Kasım Pazartesi (1); ilaç Pazartesi ve Perşembe.
    const weekly = makeMedication({
      id: 'ilac1',
      times: ['08:00'],
      schedule: { kind: 'weekdays', days: [1, 4] },
    });
    const reminders = planner.plan([weekly], now, {
      doseLogs: [log('08:00', now)],
      ...ON,
    });
    expect(ids(reminders).filter((id) => !id.includes('-t2'))).toEqual([
      'ilac1-08:00-2026-11-16-bilgi',
      'ilac1-08:00-2026-11-19',
      'ilac1-08:00-2026-11-23',
    ]);
  });

  it('süreli ilaçta bugünkü kayıtlı dozun hatırlatması kurulmaz', () => {
    const course = {
      ...aspirin,
      duration: { kind: 'days' as const, count: 3 },
      startDate: '2026-11-16',
    };
    const reminders = planner.plan([course], now, { doseLogs: [log('08:00', now)], ...ON });
    expect(ids(reminders)).not.toContain('ilac1-08:00-2026-11-16');
    expect(ids(reminders)).toContain('ilac1-08:00-2026-11-16-bilgi');
    expect(ids(reminders)).toContain('ilac1-20:00-2026-11-16');
  });
});

describe('ReminderPlanner: ikinci hatırlatmanın bütçedeki yeri (ADR-026, ADR-031)', () => {
  it('ilk hatırlatmalar ikinciden önce gelir; sığmayan ilk hatırlatma varsa sonuncusu "Uygulamayı açın" der', () => {
    const now = new Date(2026, 10, 27, 7, 0);
    const daily = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((id) =>
      makeMedication({ id, name: id, times: ['08:00', '14:00', '20:00'] }),
    );
    const course = makeMedication({
      id: 'kur',
      name: 'kur',
      times: ['08:00', '14:00', '20:00'],
      startDate: '2026-11-27',
      duration: { kind: 'days', count: 7 },
    });

    const { reminders, remindersUntil } = planner.planWithCoverage([...daily, course], now, {
      doseLogs: [],
      ...ON,
    });

    expect(reminders).toHaveLength(ReminderPlanner.MAX_PENDING);
    // 24 tekrarlanan + 3 yakın süreli + 27 ikinci + 6 uzak süreli = 60.
    expect(ids(reminders).filter((id) => id.endsWith('-t2'))).toHaveLength(27);
    const last = reminders.at(-1)!;
    expect(last.identifier).toBe('kur-20:00-2026-11-29-son');
    expect(last.content.body).toContain('Uygulamayı açın');
    expect(remindersUntil).toEqual(new Date(2026, 10, 29, 20, 0));
  });
});
