import { parseFamilyAlertRow } from '../family-alert-rows';

const ROW = {
  id: 'teslim1',
  sent_at: '2026-12-05T05:31:00+00:00',
  family_alerts: {
    patient_id: 'hasta-a',
    dose_id: 'ilac1_2026-12-05_08:00',
    medication_name: 'Aspirin',
    kind: 'missed',
    scheduled_at: '2026-12-05T05:00:00+00:00',
    taken_at: null,
  },
};

describe('parseFamilyAlertRow (panel teslimatı + olay)', () => {
  it('sunucu satırını uyarıya çevirir', () => {
    expect(parseFamilyAlertRow(ROW)).toEqual({
      deliveryId: 'teslim1',
      sentAt: '2026-12-05T05:31:00+00:00',
      patientId: 'hasta-a',
      doseId: 'ilac1_2026-12-05_08:00',
      medicationName: 'Aspirin',
      kind: 'missed',
      scheduledAt: '2026-12-05T05:00:00+00:00',
      takenAt: null,
    });
  });

  it('atlanan doz türünü okur', () => {
    expect(
      parseFamilyAlertRow({ ...ROW, family_alerts: { ...ROW.family_alerts, kind: 'skipped' } }),
    ).toEqual(expect.objectContaining({ kind: 'skipped', takenAt: null }));
  });

  it('bilinmeyen tür veya eksik olay atlanır', () => {
    expect(
      parseFamilyAlertRow({ ...ROW, family_alerts: { ...ROW.family_alerts, kind: 'x' } }),
    ).toBeNull();
    expect(parseFamilyAlertRow({ ...ROW, family_alerts: null })).toBeNull();
  });
});
