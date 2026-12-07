import type { ArchivedMedication, DoseLog, LabResult, Medication } from '@/models';

/** Okunan kayıtlar ve kullanıcıya gösterilecek Türkçe uyarılar (bozuk veri gibi). */
export type Loaded<T> = {
  items: T[];
  warnings: string[];
};

/**
 * İlaç kayıtlarının deposu (Repository deseni). Servisler yalnızca bu arayüzü bilir.
 * Bugün cihaz deposu (`LocalMedicationRepository`) uygular; 2. parçada sunucu deposu
 * aynı arayüzü uygulayacak. Bu yüzden burada hiçbir depolama ayrıntısı yoktur.
 */
export interface MedicationRepository {
  load(): Promise<Loaded<Medication>>;
  add(medication: Medication): Promise<void>;
  update(medication: Medication): Promise<void>;
  /** İlacı listeden kaldırır; doz geçmişi için silinmiş ilaçlar arasında saklanır. */
  remove(id: string): Promise<void>;
  /** Silinmiş ilaçlar (son hâlleri ve silinme anları); Geçmiş ve rapor için. */
  loadArchived(): Promise<ArchivedMedication[]>;
}

/** Doz onaylarının deposu. Yalnızca alınan dozlar kaydedilir (kararlar.md, ADR-012). */
export interface DoseLogRepository {
  load(): Promise<Loaded<DoseLog>>;
  /**
   * Doz kaydını ve ilacın düşen stoğunu tek işlemde yazar: ya ikisi birden kaydedilir
   * ya hiçbiri. Biri yazılıp diğeri kaybolursa stok ile geçmiş birbirini tutmaz.
   */
  recordDose(log: DoseLog, medication: Medication): Promise<void>;
  /** Kaydı siler ve ilacın (geri eklenmiş) stoğunu aynı işlemde yazar ("Geri al"). */
  removeDose(log: DoseLog, medication: Medication): Promise<void>;
}

/**
 * Tahlillerin deposu (ADR-041). Telefonda `LocalLabResultRepository`; rıza varsa telefon-önce
 * dekoratörü kuyruğa ekler, aile tarafında sunucu deposu doğrudan kullanılır.
 */
export interface LabResultRepository {
  load(): Promise<Loaded<LabResult>>;
  /**
   * Tahlili ekler; aynı kimlikte kayıt varsa onun yerine yazar. Kaydedilen hâl farklıysa
   * (sunucu yolları doldu, aile telefonundaki kopya silindi; ADR-043) onu döner.
   */
  save(lab: LabResult): Promise<LabResult | void>;
  remove(id: string): Promise<void>;
}
