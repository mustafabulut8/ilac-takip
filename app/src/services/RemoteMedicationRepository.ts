import { StaleWriteError } from '@/errors';
import type { ArchivedMedication, Medication } from '@/models';
import { isRecord } from '@/utils/json';
import { parseMedicationRow, toMedicationRow } from '@/validation/medication-rows';

import type { Clock } from './ports';
import type { PhotoSync } from './PhotoSync';
import type { MedicationRowsApi } from './remote-ports';
import type { Loaded, MedicationRepository } from './repositories';

/**
 * Bir kişinin sunucudaki ilaçları (`ownerId`). Aile panelinde yakının ilaçları, telefonda
 * eşitleme bu sınıfla okunur ve yazılır.
 *
 * Sunucu "son yazan kazanır" kuralıyla eski sürümle gelen değişikliği hata vermeden atlar.
 * Bu sınıf atlamayı fark eder: satırı yeniden çeker ve güncel hâliyle `StaleWriteError`
 * fırlatır. Böylece hiçbir ekran kendi eski kopyasını doğru sanmaz.
 */
export class RemoteMedicationRepository implements MedicationRepository {
  private readonly rows: MedicationRowsApi;
  private readonly ownerId: string;
  private readonly now: Clock;
  private readonly photos?: Pick<PhotoSync, 'ensureUploaded' | 'cleanUp'>;

  /** `photos` verilirse fotoğraf satırdan önce yüklenir, eskileri sonra temizlenir. */
  constructor(
    rows: MedicationRowsApi,
    ownerId: string,
    now: Clock,
    photos?: Pick<PhotoSync, 'ensureUploaded' | 'cleanUp'>,
  ) {
    this.rows = rows;
    this.ownerId = ownerId;
    this.now = now;
    this.photos = photos;
  }

  async load(): Promise<Loaded<Medication>> {
    const rows = await this.rows.list(this.ownerId);
    const items = rows.map(parseMedicationRow).filter((item): item is Medication => !!item);
    const invalid = rows.length - items.length;
    return { items, warnings: invalid > 0 ? [`Sunucudaki ${invalid} ilaç okunamadı.`] : [] };
  }

  /**
   * Sunucuda silinen ilaç `deleted_at` ile durur; son hâli ve silinme anı arşivdir.
   * Uyum raporu silinmeden önceki dozları da sayar (ADR-035, ADR-036).
   */
  async loadArchived(): Promise<ArchivedMedication[]> {
    const rows = await this.rows.listDeleted(this.ownerId);
    return rows.flatMap((row) => {
      const medication = parseMedicationRow(row);
      const deletedAt = isRecord(row) ? row.deleted_at : null;
      return medication && typeof deletedAt === 'string' ? [{ ...medication, deletedAt }] : [];
    });
  }

  add(medication: Medication) {
    return this.write(medication);
  }

  update(medication: Medication) {
    return this.write(medication);
  }

  /** `at`: silinme anı; telefondaki kuyruk silmenin yapıldığı anı verir (son yazan kazanır). */
  async remove(id: string, at = this.now().toISOString()) {
    const written = await this.rows.softDelete(id, at);
    if (!written) await this.throwStale(id);
    await this.photos?.cleanUp(this.ownerId, id, null);
  }

  private async write(medication: Medication) {
    const toSend = this.photos
      ? await this.photos.ensureUploaded(medication, this.ownerId)
      : medication;
    const written = await this.rows.write(toMedicationRow(toSend, this.ownerId));
    if (!written) await this.throwStale(medication.id);
    // Yeni fotoğraf yüklendiyse veya fotoğraf yoksa eskileri silinir; aynı fotoğrafla
    // yapılan düzenlemede sunucuya fazladan istek gitmez.
    if (toSend !== medication || !toSend.photoPath) {
      await this.photos?.cleanUp(this.ownerId, medication.id, toSend.photoPath || null);
    }
  }

  private async throwStale(id: string): Promise<never> {
    const row = await this.rows.fetch(id);
    // Bu arada silinmişse güncel hâl yoktur; çağıran taraf ilacı kendi listesinden kaldırır.
    const deleted = isRecord(row) && row.deleted_at !== null && row.deleted_at !== undefined;
    throw new StaleWriteError(id, deleted ? null : parseMedicationRow(row));
  }
}
