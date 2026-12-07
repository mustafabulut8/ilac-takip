import {
  deviceNotifications,
  FakeMedicationRows,
  makeMedication,
  MemoryKeyValueStore,
} from '@/test-utils/fakes';

import { LocalDeviceStore } from '../local/LocalDeviceStore';
import { LocalDoseLogRepository } from '../local/LocalDoseLogRepository';
import { LocalMedicationRepository } from '../local/LocalMedicationRepository';
import { NotificationService } from '../NotificationService';
import { Outbox } from '../Outbox';
import { PhotoSync } from '../PhotoSync';
import { RemoteMedicationRepository } from '../RemoteMedicationRepository';
import { SyncService } from '../SyncService';

const OWNER = 'yasli';
const NOW = new Date(Date.UTC(2026, 11, 7, 9, 0));

/**
 * Rıza geri alınınca sunucudaki fotoğraflar silinir, telefondaki ilaç ise eski sunucu
 * yolunu (`photoPath`) taşımaya devam eder. Rıza yeniden verilince fotoğraf yeniden
 * yüklenmeli; yoksa satır artık var olmayan bir dosyayı gösterir.
 */
describe('SyncService.uploadAll: rıza yeniden verilince ilaç fotoğrafı', () => {
  function setup() {
    const medication = makeMedication({
      photoFile: 'ilac1.jpg',
      photoPath: `${OWNER}/ilac1-1.jpg`,
      updatedAt: NOW.toISOString(),
    });
    const store = new MemoryKeyValueStore({
      medications: JSON.stringify([medication]),
      schemaVersion: '4',
    });
    const device = new LocalDeviceStore(store, () => NOW);
    const rows = new FakeMedicationRows();
    const uploads: string[] = [];
    const storage = {
      upload: jest.fn(async (path: string) => void uploads.push(path)),
      removeExcept: jest.fn(async () => undefined),
      signedUrl: jest.fn(async (path: string) => path),
    };
    const photos = new PhotoSync(storage, { photoUri: (name) => `file:///${name}` }, () => NOW);
    const sync = new SyncService({
      local: new LocalMedicationRepository(device),
      localDoseLogs: new LocalDoseLogRepository(device),
      remoteFor: (ownerId) => new RemoteMedicationRepository(rows, ownerId, () => NOW, photos),
      api: rows,
      outbox: new Outbox(store),
      store,
      reminders: new NotificationService(deviceNotifications([]).api, 'ios', () => NOW),
    });
    sync.setOwner(OWNER);
    sync.start();
    return { rows, uploads, sync };
  }

  it('telefondaki fotoğraf yeniden yüklenir ve satıra yeni yol yazılır', async () => {
    const { rows, uploads, sync } = setup();
    await sync.uploadAll();
    const path = `${OWNER}/ilac1-${NOW.getTime()}.jpg`;
    expect(uploads).toEqual([path]);
    expect(rows.get('ilac1')).toMatchObject({ photo_path: path });
  });
});
