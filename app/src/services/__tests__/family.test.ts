import { deviceNotifications, FakeMedicationRows, makeMedication } from '@/test-utils/fakes';
import { toMedicationRow } from '@/validation/medication-rows';

import { DoseCalculator } from '../DoseCalculator';
import { createFamilyServices, FamilyDashboardService, NO_REMINDERS } from '../family';
import { NotificationService } from '../NotificationService';
import { RemoteDoseLogRepository } from '../RemoteDoseLogRepository';
import type { DoseLogRowsApi } from '../remote-ports';

const PATIENT = 'fatma';
const NOW = new Date(2026, 10, 27, 10, 0);
const today = '2026-11-27';

class FakeDoseRows implements DoseLogRowsApi {
  rows: unknown[] = [];
  since: string[] = [];
  async list(_ownerId: string, fromDate: string) {
    this.since.push(fromDate);
    return this.rows;
  }
}

function doseRow(medicationId: string, time: string) {
  return {
    id: `${medicationId}_${today}_${time}`,
    medication_id: medicationId,
    scheduled_date: today,
    scheduled_time: time,
    taken_at: `${today}T06:00:00Z`,
    status: 'taken',
  };
}

function setup() {
  const rows = new FakeMedicationRows();
  const doseRows = new FakeDoseRows();
  const photos = { savePhoto: jest.fn().mockResolvedValue(''), deletePhoto: jest.fn() };
  return { rows, doseRows, photos };
}

describe('RemoteDoseLogRepository', () => {
  it('alınan ve atlanan dozları okur; bozuk satır sayılmaz', async () => {
    const { doseRows } = setup();
    doseRows.rows = [
      doseRow('a', '08:00'),
      { ...doseRow('a', '20:00'), status: 'skipped' },
      { id: 1 },
    ];
    const repository = new RemoteDoseLogRepository(doseRows, PATIENT, () => NOW);
    const loaded = await repository.load();
    expect(loaded.items).toEqual([
      {
        id: `a_${today}_08:00`,
        medicationId: 'a',
        date: today,
        time: '08:00',
        takenAt: `${today}T06:00:00Z`,
      },
      {
        id: `a_${today}_20:00`,
        medicationId: 'a',
        date: today,
        time: '20:00',
        takenAt: `${today}T06:00:00Z`,
        status: 'skipped',
      },
    ]);
    expect(loaded.warnings).toEqual(['Sunucudaki 1 doz kaydı okunamadı.']);
  });

  it('aile yakını adına doz onaylayamaz ve geri alamaz', async () => {
    const repository = new RemoteDoseLogRepository(setup().doseRows, PATIENT, () => NOW);
    await expect(repository.recordDose()).rejects.toThrow();
    await expect(repository.removeDose()).rejects.toThrow();
  });
});

describe('createFamilyServices: aile yakını için ilaç ekler', () => {
  it('ilaç yakının sunucudaki listesine yazılır; aile telefonu hatırlatma kurmaz', async () => {
    const { rows, doseRows, photos } = setup();
    // Aile telefonundaki gerçek bildirim servisi: yakının ilaçları buraya hiç ulaşmamalı.
    const device = deviceNotifications();
    new NotificationService(device.api, 'ios', () => NOW);
    const services = createFamilyServices({ rows, doseRows, photos, now: () => NOW }, PATIENT);

    const added = await services.medications.add([], {
      name: 'Metformin',
      dose: '1000 mg',
      amount: 1,
      unit: 'adet',
      location: '',
      form: 'tablet',
      times: ['09:00'],
      schedule: { kind: 'daily' },
      duration: { kind: 'continuous' },
      mealTiming: 'full',
      stock: 30,
      lowStockThreshold: 5,
      markedLow: false,
      reminder: 'general',
      photoSourceUri: null,
    });
    const [medication] = added.medications;
    await services.medications.update(added.medications, medication!.id, { times: ['10:00'] });

    expect(rows.get(medication!.id)).toMatchObject({ owner_id: PATIENT, times: ['10:00'] });
    expect(device.pending.size).toBe(0);
    expect(device.api.scheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('hatırlatıcı boştur: hiçbir şey kurmaz, kaldırmaz', async () => {
    await expect(NO_REMINDERS.sync([makeMedication()])).resolves.toBeUndefined();
    await expect(NO_REMINDERS.cancelMedication(makeMedication())).resolves.toBeUndefined();
  });

  it('sunucuda değişiklik olunca (Realtime) güncel listeyi verir; bayat düzenlemeden sonra da', async () => {
    const { rows, doseRows, photos } = setup();
    let notify = () => {};
    const realtime = {
      subscribe: jest.fn((_owner: string, onChange: () => void) => {
        notify = onChange;
        return () => {};
      }),
    };
    const services = createFamilyServices(
      { rows, doseRows, photos, realtime, now: () => NOW },
      PATIENT,
    );
    const listener = jest.fn();
    services.changes.subscribe(listener);
    expect(realtime.subscribe).toHaveBeenCalledWith(PATIENT, expect.any(Function));
    rows.put(toMedicationRow(makeMedication({ id: 'yeni', name: 'Yeni' }), PATIENT));
    notify();
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(listener).toHaveBeenCalledWith([expect.objectContaining({ id: 'yeni' })]);
  });

  it('rapor verisi: ilaçlar, silinmiş ilaçlar ve dönemin başından bu yana doz kayıtları', async () => {
    const { rows, doseRows, photos } = setup();
    rows.put(toMedicationRow(makeMedication({ id: 'a' }), PATIENT));
    rows.put({
      ...toMedicationRow(makeMedication({ id: 'b' }), PATIENT),
      deleted_at: NOW.toISOString(),
    });
    doseRows.rows = [doseRow('a', '08:00')];
    const family = createFamilyServices({ rows, doseRows, photos, now: () => NOW }, PATIENT);
    const data = await family.reportData('2026-09-01');
    expect(doseRows.since).toEqual(['2026-09-01']);
    expect(data.medications.map((item) => item.id)).toEqual(['a']);
    expect(data.archived.map((item) => item.id)).toEqual(['b']);
    expect(data.doseLogs.map((log) => log.id)).toEqual([`a_${today}_08:00`]);
  });

  it('doz onayı aile tarafında yoktur', async () => {
    const services = createFamilyServices({ ...setup(), now: () => NOW }, PATIENT);
    expect(await services.doses.confirmDose()).toBeNull();
  });
});

describe('FamilyDashboardService', () => {
  function dashboard() {
    const { rows, doseRows } = setup();
    const status = {
      read: jest.fn().mockResolvedValue({ remindersUntil: null, reminderAlert: null }),
    };
    const service = new FamilyDashboardService(
      rows,
      doseRows,
      new DoseCalculator(),
      () => NOW,
      status,
    );
    return { rows, doseRows, status, service };
  }

  it('bugünün dozları mevcut doz kurallarıyla: alındı, kaçırıldı, bekliyor', async () => {
    const { rows, doseRows, service } = dashboard();
    rows.put(
      toMedicationRow(makeMedication({ id: 'met', name: 'Metformin', times: ['08:00'] }), PATIENT),
    );
    rows.put(
      toMedicationRow(makeMedication({ id: 'cor', name: 'Coraspin', times: ['09:00'] }), PATIENT),
    );
    rows.put(
      toMedicationRow(
        makeMedication({ id: 'ato', name: 'Atorvastatin', times: ['21:00'] }),
        PATIENT,
      ),
    );
    doseRows.rows = [doseRow('cor', '09:00')];

    const summary = await service.summaryOf(PATIENT);

    expect(summary.doses.map((dose) => [dose.time, dose.status])).toEqual([
      ['08:00', 'kacirildi'],
      ['09:00', 'alindi'],
      ['21:00', 'bekliyor'],
    ]);
    expect(summary.progress).toEqual({ taken: 1, total: 3 });
    expect(summary.missed.map((dose) => dose.medication.name)).toEqual(['Metformin']);
    // Dünden bu yana alınan dozlar istenir (gece yarısından sonra dünün dozları da görünür).
    expect(doseRows.since).toEqual(['2026-11-26']);
  });

  it('"telefona ulaştı" bilgisi boş olan ilaçları ayrıca verir', async () => {
    const { rows, service } = dashboard();
    rows.familyWrite(toMedicationRow(makeMedication({ id: 'yeni' }), PATIENT));
    rows.put({ ...toMedicationRow(makeMedication({ id: 'eski' }), PATIENT), delivered_at: 'x' });
    expect((await service.summaryOf(PATIENT)).undeliveredIds).toEqual(['yeni']);
  });

  it('yakının telefonundaki hatırlatmaların ne zamana kadar kurulu olduğunu verir', async () => {
    const { status, service } = dashboard();
    status.read.mockResolvedValue({
      remindersUntil: '2026-11-28T09:00:00.000Z',
      reminderAlert: 'off',
    });
    const summary = await service.summaryOf(PATIENT);
    expect(summary.remindersUntil).toBe('2026-11-28T09:00:00.000Z');
    // Telefondaki genel uyarı ayarı da panele gelir (ADR-045).
    expect(summary.reminderAlert).toBe('off');
    expect(status.read).toHaveBeenCalledWith(PATIENT);
  });

  it('son okunan veriden saat ilerleyince durum yeniden hesaplanır; sunucuya yeniden sorulmaz', async () => {
    const { rows, doseRows, service } = dashboard();
    rows.put(toMedicationRow(makeMedication({ id: 'seker', times: ['20:35'] }), PATIENT));
    const snapshot = await service.snapshotOf(PATIENT);
    expect(snapshot.fetchedAt).toBe(NOW.toISOString());
    const calls = doseRows.since.length;

    const at2040 = service.summarize(snapshot, new Date(2026, 10, 27, 20, 40));
    expect(at2040.doses.map((dose) => dose.status)).toEqual(['bekliyor']);
    const at2204 = service.summarize(snapshot, new Date(2026, 10, 27, 22, 4));
    expect(at2204.missed.map((dose) => dose.time)).toEqual(['20:35']);
    expect(at2204.fetchedAt).toBe(NOW.toISOString());
    expect(doseRows.since).toHaveLength(calls);
  });

  it('telefon durumu okunamazsa panel yine açılır (uyarı yok)', async () => {
    const { status, service } = dashboard();
    status.read.mockRejectedValue(new Error('ağ'));
    const summary = await service.summaryOf(PATIENT);
    expect(summary.remindersUntil).toBeNull();
    expect(summary.reminderAlert).toBeNull();
  });
});
