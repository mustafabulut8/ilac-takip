import type { FamilyAlertNotice } from '@/models';

import { FamilyAlertsService } from '../FamilyAlertsService';
import type { FamilyAlertsApi } from '../remote-ports';

const NOW = new Date('2026-12-05T06:00:00.000Z');
const notice = (deliveryId: string, sentAt: string): FamilyAlertNotice => ({
  deliveryId,
  sentAt,
  patientId: 'hasta-a',
  doseId: `ilac1_${deliveryId}`,
  medicationName: 'Aspirin',
  kind: 'missed',
  scheduledAt: '2026-12-05T05:00:00.000Z',
  takenAt: null,
});

function setup() {
  const api: jest.Mocked<FamilyAlertsApi> = {
    unseenSince: jest
      .fn()
      .mockResolvedValue([
        notice('eski', '2026-12-05T05:31:00.000Z'),
        notice('yeni', '2026-12-05T05:51:00.000Z'),
      ]),
    markSeen: jest.fn().mockResolvedValue(undefined),
    emailAlerts: jest.fn().mockResolvedValue(null),
    setEmailAlerts: jest.fn().mockResolvedValue(undefined),
  };
  return { api, service: new FamilyAlertsService(api, () => NOW) };
}

describe('FamilyAlertsService (Aile Paneli "Son uyarılar" ve e-posta tercihi, ADR-034)', () => {
  it('son 24 saatin görülmemiş uyarıları, yeniden eskiye', async () => {
    const { api, service } = setup();
    const alerts = await service.recent();
    expect(api.unseenSince).toHaveBeenCalledWith('2026-12-04T06:00:00.000Z');
    expect(alerts.map((alert) => alert.deliveryId)).toEqual(['yeni', 'eski']);
  });

  it('"Gördüm" teslimatı işaretler', async () => {
    const { api, service } = setup();
    await service.markSeen('yeni');
    expect(api.markSeen).toHaveBeenCalledWith('yeni', NOW.toISOString());
  });

  it('tercih satırı yoksa e-posta açık; değiştirilince yazılır', async () => {
    const { api, service } = setup();
    expect(await service.emailAlerts('aile-b')).toBe(true);
    api.emailAlerts.mockResolvedValue(false);
    expect(await service.emailAlerts('aile-b')).toBe(false);
    await service.setEmailAlerts('aile-b', false);
    expect(api.setEmailAlerts).toHaveBeenCalledWith('aile-b', false);
  });
});
