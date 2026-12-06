import type { DoseLog, Medication, ReminderSettings } from '@/models';
import type { ViewableFile } from '@/utils/lab-share';

/**
 * Servislerin dış dünyadan beklediği küçük arayüzler (bağımlılığın tersine çevrilmesi).
 * Servis somut sınıfı değil bu arayüzleri bilir; gerçek uygulamaları `services/index.ts`
 * bağlar, testler sahtesini verir. Her arayüzün en az iki uygulaması vardır: gerçek ve sahte.
 */

/** Şu anki zaman. Testte sabit bir an verilir; böylece "kaçırıldı" gibi kurallar denenebilir. */
export type Clock = () => Date;

/** Gerçek saat; yalnızca composition root'ta verilir. */
export const systemClock: Clock = () => new Date();

/** İlaç değişince hatırlatmaları eşitleyen taraf (gerçeği: NotificationService). */
/** `rescheduleAll`: kurulu hatırlatmalar da silinip yeniden kurulur (ses değişince, ADR-039). */
export type SyncOptions = { rescheduleAll?: boolean };

export interface ReminderScheduler {
  sync(medications: Medication[], options?: SyncOptions): Promise<void>;
  cancelMedication(medication: Medication): Promise<void>;
}

/**
 * Hatırlatma planının ilaç listesi dışında bilmesi gerekenler: kayıtlı dozlar (onaylanan ve
 * atlanan dozun ikinci hatırlatması kurulmaz, erken alınanınki "tekrar almayın" olur) ve
 * kullanıcının ayarı. Gerçeği telefondaki depolar; testte sahtesi verilir.
 */
export interface ReminderContext {
  doseLogs(): Promise<DoseLog[]>;
  settings(): Promise<ReminderSettings>;
}

/**
 * Doz kararından sonra bildirimleri düzelten taraf (gerçeği: NotificationService):
 * ertelenmiş bildirimi kaldırır ve planı yeniden kurar (ikinci hatırlatma kalkar, erken alınan
 * doz için "tekrar almayın" kurulur).
 */
export interface DoseReminders {
  cancelSnooze(medicationId: string, date: string, time: string): Promise<void>;
  sync(medications: Medication[]): Promise<void>;
}

/** İlaç fotoğraflarını kalıcı klasörde tutan taraf (gerçeği: PhotoService). */
export interface PhotoStore {
  savePhoto(sourceUri: string, baseName: string): Promise<string>;
  deletePhoto(fileName: string): void;
}

/** Telefona kaydedilmiş tahlil dosyası: adları ve boyutu. */
export type StoredLabFile = { fileName: string; thumbFile: string; sizeBytes: number };

/**
 * Tahlil dosyalarını telefonda tutan taraf (gerçeği: `LabFileDevice`). Fotoğraf küçültülüp
 * JPEG'e çevrilir ve küçük resmi üretilir; PDF olduğu gibi kopyalanır. Dosyanın içine
 * bakılmaz (ADR-028).
 */
export interface LabFileStore {
  saveImage(sourceUri: string, labId: string, fileId: string): Promise<StoredLabFile>;
  savePdf(sourceUri: string, labId: string, fileId: string): Promise<StoredLabFile>;
  removeFiles(labId: string, fileNames: string[]): void;
  /** Tahlilin klasörünü bütün dosyalarıyla siler. */
  removeLab(labId: string): void;
}

/**
 * Dosyayı telefonun kendi görüntüleyicisinde açar (ADR-041, 8. karar): bugün `File.preview`
 * (iOS'ta QuickLook, Android'de PDF okuyucu). Çalışmazsa yalnızca adaptör değişir.
 */
export type { ViewableFile };

export interface FileViewer {
  open(file: ViewableFile): Promise<void>;
}
