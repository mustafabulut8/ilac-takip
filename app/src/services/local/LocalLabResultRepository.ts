import { StorageError } from '@/errors';
import type { LabResult } from '@/models';
import { safeJsonParse } from '@/utils/json';
import { logger } from '@/utils/logger';
import { parseLabResultRecord } from '@/validation/lab-records';

import type { Clock } from '../ports';
import type { LabResultRepository, Loaded } from '../repositories';
import type { KeyValueStore } from './LocalDeviceStore';

/** Telefondaki anahtar (kullanıcı öneki `UserScopedStore`'dan gelir); adı değişmez. */
const KEY = 'labResults';

const READ_FAILED = 'Tahlilleriniz telefondan okunamadı. Lütfen uygulamayı kapatıp yeniden açın.';
const WRITE_FAILED = 'Tahlil telefona kaydedilemedi. Lütfen tekrar deneyin.';

/**
 * Tahliller telefonda, kullanıcıya özel `labResults` anahtarında (ADR-041). Rızasız
 * kullanıcının tek kopyasıdır. Kural `LocalDeviceStore` ile aynı: bozuk veri silinmez,
 * `labResults.yedek-<zaman>` anahtarına kopyalanır; okunamayan verinin üzerine yazılmaz.
 */
export class LocalLabResultRepository implements LabResultRepository {
  private readonly store: KeyValueStore;
  private readonly now: Clock;

  constructor(store: KeyValueStore, now: Clock) {
    this.store = store;
    this.now = now;
  }

  async load(): Promise<Loaded<LabResult>> {
    let text: string | null;
    try {
      text = await this.store.getItem(KEY);
    } catch (error) {
      throw new StorageError('Tahliller okunamadı', READ_FAILED, { cause: error });
    }
    if (text === null) return { items: [], warnings: [] };

    const parsed = safeJsonParse(text);
    if (!parsed.ok || !Array.isArray(parsed.value)) {
      await this.backup(text);
      return {
        items: [],
        warnings: ['Kayıtlı tahlilleriniz okunamadı. Bozuk veri yedeklendi.'],
      };
    }
    const items = parsed.value
      .map(parseLabResultRecord)
      .filter((lab): lab is LabResult => lab !== null);
    const invalid = parsed.value.length - items.length;
    if (invalid === 0) return { items, warnings: [] };
    await this.backup(text);
    return {
      items,
      warnings: [`Kayıtlı ${invalid} tahlil okunamadı. Bozuk veri yedeklendi.`],
    };
  }

  async save(lab: LabResult) {
    const { items } = await this.load();
    const exists = items.some((item) => item.id === lab.id);
    await this.write(
      exists ? items.map((item) => (item.id === lab.id ? lab : item)) : [...items, lab],
    );
  }

  async remove(id: string) {
    const { items } = await this.load();
    await this.write(items.filter((item) => item.id !== id));
  }

  private async write(labs: LabResult[]) {
    try {
      await this.store.setItem(KEY, JSON.stringify(labs));
    } catch (error) {
      throw new StorageError('Tahliller yazılamadı', WRITE_FAILED, { cause: error });
    }
  }

  /** Yedek alınamazsa yazma güvenli değildir; hata fırlatılır, veri olduğu gibi kalır. */
  private async backup(text: string) {
    const backupKey = `${KEY}.yedek-${this.now().getTime()}`;
    try {
      await this.store.setItem(backupKey, text);
      logger.warn(`Bozuk tahlil verisi yedeklendi: ${backupKey}`);
    } catch (error) {
      throw new StorageError('Bozuk tahlil verisi yedeklenemedi', READ_FAILED, { cause: error });
    }
  }
}
