import type { LabResult } from '@/models';
import { logger } from '@/utils/logger';

import type { LabFileStore } from './ports';
import type { LabResultRepository } from './repositories';

/**
 * Aile telefonunda yakının tahlilleri (Decorator; ADR-043). Aile üyesinin eklediği dosya
 * önce telefona yazılır, sunucu deposu (`RemoteLabResultRepository`) onu yükler. Yükleme
 * bitince telefondaki kopya silinir: hastanın sağlık verisi aile telefonunda kalıcı durmaz.
 * Açılan sayfa gerektiğinde önbelleğe (`Paths.cache/labs/`) indirilir.
 */
export class FamilyLabResultRepository implements LabResultRepository {
  private readonly remote: LabResultRepository;
  private readonly device: Pick<LabFileStore, 'removeLab'>;

  constructor(remote: LabResultRepository, device: Pick<LabFileStore, 'removeLab'>) {
    this.remote = remote;
    this.device = device;
  }

  load() {
    return this.remote.load();
  }

  async save(lab: LabResult): Promise<LabResult> {
    const saved = (await this.remote.save(lab)) ?? lab;
    try {
      this.device.removeLab(lab.id);
    } catch (error) {
      logger.warn('Yüklenen tahlilin telefondaki kopyası silinemedi:', error);
    }
    return {
      ...saved,
      files: saved.files.map((file) => ({ ...file, fileName: '', thumbFile: '' })),
    };
  }

  remove(id: string) {
    return this.remote.remove(id);
  }
}
