import type { DoseLog, FamilyAlertNotice, ReminderAlert } from '@/models';
import type { DeviceStatus } from '@/validation/device-status-rows';
import type { LabRow } from '@/validation/lab-rows';
import type { MedicationRow } from '@/validation/medication-rows';

/**
 * Sunucudaki `medications` tablosunun repository'nin kullandığı kısmı. Gerçeği
 * `remote/SupabaseMedicationRows` (Supabase sorguları), testte `FakeMedicationRows`.
 * Satırlar ham döner; denetim `validation/medication-rows.ts`'dedir.
 */
export interface MedicationRowsApi {
  /** Kişinin silinmemiş ilaçları. */
  list(ownerId: string): Promise<unknown[]>;
  /** Kişinin silinmiş ilaçları (`deleted_at` dolu); uyum raporu için (ADR-035). */
  listDeleted(ownerId: string): Promise<unknown[]>;
  /**
   * Satırı ekler veya günceller. Sunucu yazmayı atladıysa (eski sürüm veya yetki yok)
   * `false` döner; hata fırlatmaz.
   */
  write(row: MedicationRow): Promise<boolean>;
  /** Yumuşak silme (`deleted_at`); atlandıysa `false`. */
  softDelete(id: string, at: string): Promise<boolean>;
  /** Tek satır (silinmiş olsa da); görünmüyorsa `null`. */
  fetch(id: string): Promise<unknown>;
}

/** Sunucuda kim, neyi, hangi sürümüyle aldı: "telefona ulaştı" işareti için. */
export type DeliveredItem = { id: string; server_updated_at: string };

/** Eşitlemenin sunucudan kullandığı kısım (gerçeği: `remote/SupabaseMedicationRows`). */
export interface SyncApi {
  /**
   * `cursor`'dan (sunucu zamanı, `server_updated_at`) sonra değişen ilaçlar, silinenler
   * dahil, eskiden yeniye. İmleç metin olarak saklanır: mikro saniye hassasiyeti
   * JavaScript `Date`'e çevrilince kaybolur ve aynı değişiklik yeniden gelirdi.
   */
  changedSince(ownerId: string, cursor: string | null): Promise<unknown[]>;
  /** İlaçların bu sürümünün telefona ulaştığını yazar (`mark_delivered`). */
  markDelivered(items: DeliveredItem[]): Promise<void>;
  /** Doz onayı; sunucu stoğu `amount` kadar düşürür, aynı doz iki kez düşürmez. */
  recordDose(log: DoseLog, amount: number): Promise<void>;
  /** "Geri al": kaydı siler, alınmış dozda `amount` kadar stoğu geri ekler (`undo_dose`). */
  undoDose(log: DoseLog, amount: number): Promise<void>;
}

/** Sunucudaki `dose_logs` tablosu (gerçeği: `remote/SupabaseDoseLogRows`). */
export interface DoseLogRowsApi {
  /** Kişinin `fromDate` (YYYY-MM-DD) gününden bu yana doz kayıtları. */
  list(ownerId: string, fromDate: string): Promise<unknown[]>;
}

/** Sunucudaki `medication-photos` kovası (gerçeği: `remote/SupabasePhotoStorage`). */
export interface PhotoStorageApi {
  /** Telefondaki dosyayı (`localUri`) verilen yola yükler. */
  upload(path: string, localUri: string): Promise<void>;
  /** İlacın `keepPath` dışındaki bütün fotoğraflarını siler (`null`: hepsini). */
  removeExcept(ownerId: string, medicationId: string, keepPath: string | null): Promise<void>;
  /** Özel kovadaki fotoğraf için süreli imzalı adres. */
  signedUrl(path: string, expiresInSeconds: number): Promise<string>;
}

/**
 * Sunucudaki `lab_results` tablosu (gerçeği: `remote/SupabaseLabRows`, testte `FakeLabRows`).
 * Satırlar ham döner; denetim `validation/lab-rows.ts`'dedir (ADR-041).
 */
export interface LabRowsApi {
  /** Kişinin silinmemiş tahlilleri. */
  list(ownerId: string): Promise<unknown[]>;
  /** Ekler veya günceller; tetikleyici eski sürümü atladıysa `false`. */
  write(row: LabRow): Promise<boolean>;
  /** Yumuşak silme (`deleted_at`); atlandıysa veya satır yoksa `false`. */
  softDelete(id: string, at: string): Promise<boolean>;
  /** Tek satır (silinmiş olsa da); görünmüyorsa `null`. */
  fetch(id: string): Promise<unknown>;
  /** `cursor`'dan sonra değişen tahliller, silinenler dahil, eskiden yeniye (ilaçtaki gibi). */
  changedSince(ownerId: string, cursor: string | null): Promise<unknown[]>;
}

/** Kovadaki bir dosya: tam yol ve yüklenme anı (bilinmiyorsa null). */
export type StoredObject = { path: string; createdAt: string | null };

/** Sunucudaki `lab-files` kovası (gerçeği: `remote/SupabaseLabStorage`; ADR-041, ADR-042). */
export interface LabStorageApi {
  /** Telefondaki dosyayı (`localUri`) verilen yola yükler; varsa üzerine yazar. */
  upload(path: string, localUri: string, contentType: string): Promise<void>;
  remove(paths: string[]): Promise<void>;
  /** `sahip/tahlil` klasöründeki dosyalar. */
  list(folder: string): Promise<StoredObject[]>;
  /** Sahibin klasöründeki tahlil klasörlerinin adları (tahlil kimlikleri). */
  folders(ownerId: string): Promise<string[]>;
  signedUrl(path: string, expiresInSeconds: number): Promise<string>;
}

/** Telefon durumu satırı (`device_status`). */
export type DeviceStatusRow = {
  owner_id: string;
  reminders_until: string | null;
  last_synced_at: string;
  /** Genel uyarı ayarı (ADR-045); bilinmiyorsa gönderilmez, sunucudaki değer kalır. */
  reminder_mode?: ReminderAlert;
};

/** `device_status` tablosu (gerçeği: `remote/SupabaseDeviceStatus`). */
export interface DeviceStatusApi {
  write(row: DeviceStatusRow): Promise<void>;
}

/**
 * Aile tarafı: yakının telefonundaki hatırlatmalar ne zamana kadar kurulu ve genel uyarı
 * ayarı (satır yoksa ikisi de `null`).
 */
export interface DeviceStatusReader {
  read(ownerId: string): Promise<DeviceStatus>;
}

/** Aile tarafı uyarılar ve e-posta tercihi (gerçeği: `remote/SupabaseFamilyAlerts`). */
export interface FamilyAlertsApi {
  /** Bu kullanıcının `since`'ten sonra panele düşmüş, görülmemiş uyarıları. */
  unseenSince(since: string): Promise<FamilyAlertNotice[]>;
  markSeen(deliveryId: string, seenAt: string): Promise<void>;
  /** Tercih satırı yoksa `null`. */
  emailAlerts(userId: string): Promise<boolean | null>;
  setEmailAlerts(userId: string, enabled: boolean): Promise<void>;
}

/** Hesap silme (ADR-037): şifreyle yeniden doğrulama ve sunucu fonksiyonu `hesabi-sil`. */
export interface AccountDeletionApi {
  /** Şifreyi doğrular ve oturumu tazeler; yanlışsa `AuthError` (invalid_credentials). */
  reauthenticate(email: string, password: string): Promise<void>;
  deleteAccount(): Promise<void>;
}
