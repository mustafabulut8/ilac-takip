import type { DoseLog } from '@/models';
import { makeMedication } from '@/test-utils/fakes';

import { ReminderPlanner } from '../ReminderPlanner';

/** Genel uyarı ve ilaç başına ayar (ADR-044). */
const NOW = new Date(2026, 10, 16, 6, 30);
const planner = new ReminderPlanner();

const aspirin = makeMedication({ id: 'aspirin', times: ['08:00'] });
const parol = makeMedication({ id: 'parol', name: 'Parol', times: ['09:00'] });
const takenEarly: DoseLog = {
  id: 'aspirin_2026-11-16_08:00',
  medicationId: 'aspirin',
  date: '2026-11-16',
  time: '08:00',
  takenAt: new Date(2026, 10, 16, 6, 20).toISOString(),
};

const alertsById = (reminders: ReturnType<ReminderPlanner['plan']>) =>
  Object.fromEntries(reminders.map((reminder) => [reminder.identifier, reminder.content.alert]));

describe('ReminderPlanner: uyarı türü (ADR-044)', () => {
  it('"Hatırlatma istemiyorum": hiçbir bildirim kurulmaz, "Tekrar almayın" da', () => {
    const reminders = planner.plan([aspirin, parol], NOW, {
      doseLogs: [takenEarly],
      secondReminder: true,
      alert: 'off',
    });
    expect(reminders).toEqual([]);
  });

  it('her doz hatırlatması genel uyarıyı taşır; sessiz ilaç sessiz gelir', () => {
    const silentParol = { ...parol, reminder: 'silent' as const };
    const reminders = planner.plan([aspirin, silentParol], NOW, {
      doseLogs: [],
      secondReminder: true,
      alert: 'voice',
    });
    expect(alertsById(reminders)).toEqual({
      'aspirin-08:00': 'voice',
      'parol-09:00': 'silent',
      'aspirin-08:00-2026-11-16-t2': 'voice',
      'parol-09:00-2026-11-16-t2': 'silent',
    });
  });

  it('hatırlatması kapalı ilaçta ilk ve ikinci hatırlatma yok; "Tekrar almayın" yine gelir', () => {
    const mutedAspirin = { ...aspirin, reminder: 'off' as const };
    const reminders = planner.plan([mutedAspirin, parol], NOW, {
      doseLogs: [takenEarly],
      secondReminder: true,
      alert: 'sound',
    });
    expect(alertsById(reminders)).toEqual({
      'parol-09:00': 'sound',
      'parol-09:00-2026-11-16-t2': 'sound',
      // Bilgi bildirimi "İlaç vakti" demez; genel uyarı sessiz değilse telefonun sesi.
      'aspirin-08:00-2026-11-16-bilgi': 'sound',
    });
  });

  it('genel ayar sessizse "Tekrar almayın" da sessiz gelir', () => {
    const reminders = planner.plan([aspirin], NOW, {
      doseLogs: [takenEarly],
      secondReminder: false,
      alert: 'silent',
    });
    const info = reminders.find((reminder) => reminder.identifier.endsWith('-bilgi'));
    expect(info?.content.alert).toBe('silent');
  });

  it('hatırlatması kapalı ilaçlar 60 bildirimlik bütçeyi doldurmaz', () => {
    const course = (id: string, reminder: 'general' | 'off') =>
      makeMedication({
        id,
        times: ['08:00', '14:00', '20:00'],
        startDate: '2026-11-16',
        duration: { kind: 'days', count: 10 },
        reminder,
      });
    // Kapalı iki kür 60 hatırlatma ederdi; açık kür 30 hatırlatmanın hepsi kurulur.
    const { reminders, remindersUntil } = planner.planWithCoverage(
      [course('kapali1', 'off'), course('kapali2', 'off'), course('acik', 'general')],
      NOW,
      { doseLogs: [], secondReminder: false, alert: 'sound' },
    );
    expect(reminders).toHaveLength(30);
    expect(reminders.every((reminder) => reminder.identifier.startsWith('acik-'))).toBe(true);
    expect(remindersUntil).toBeNull();
  });
});
