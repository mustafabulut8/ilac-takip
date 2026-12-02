import { FakeStorage, makeMedication } from '@/test-utils/fakes';

import { DoseCalculator } from '../DoseCalculator';
import { DoseService } from '../DoseService';

const NOW = new Date(2026, 10, 16, 6, 30);

function setup() {
  const storage = new FakeStorage();
  storage.medications = [makeMedication({ id: 'ilac1', times: ['08:00', '20:00'] })];
  const reminders = {
    cancelSnooze: jest.fn().mockResolvedValue(undefined),
    sync: jest.fn().mockResolvedValue(undefined),
  };
  const service = new DoseService(
    storage.doseLogRepository,
    reminders,
    new DoseCalculator(),
    () => NOW,
  );
  const state = () => ({ medications: storage.medications, doseLogs: storage.doseLogs });
  return { storage, reminders, service, state };
}

describe('DoseService: doz kararından sonra hatırlatmalar yeniden kurulur (ADR-030, ADR-031)', () => {
  it('onay, atlama ve geri almadan sonra yeni ilaç listesiyle eşitlenir', async () => {
    const { storage, reminders, service, state } = setup();

    const confirmed = await service.confirmDose(state(), 'ilac1', '2026-11-16', '08:00');
    expect(reminders.sync).toHaveBeenLastCalledWith(confirmed?.medications);
    storage.doseLogs = confirmed!.doseLogs;

    const undone = await service.undoDose(state(), 'ilac1_2026-11-16_08:00');
    expect(reminders.sync).toHaveBeenLastCalledWith(undone?.medications);

    await service.skipDose(state(), 'ilac1', '2026-11-16', '20:00');
    expect(reminders.sync).toHaveBeenCalledTimes(3);
  });

  it('eşitleme başarısız olsa da karar geçerlidir', async () => {
    const { reminders, service, state } = setup();
    reminders.sync.mockRejectedValue(new Error('izin yok'));
    expect(await service.confirmDose(state(), 'ilac1', '2026-11-16', '08:00')).not.toBeNull();
  });

  it('kayıt yazılmadıysa eşitlenmez', async () => {
    const { reminders, service, state } = setup();
    expect(await service.undoDose(state(), 'yok')).toBeNull();
    expect(reminders.sync).not.toHaveBeenCalled();
  });
});
