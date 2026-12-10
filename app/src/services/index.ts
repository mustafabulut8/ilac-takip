import { AccountDeletionService } from './AccountDeletionService';
import { AdherenceReportService } from './AdherenceReportService';
import { File } from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { isSupabaseConfigured } from '@/config';
import { defaultReminderSettings } from '@/models';
import { createId } from '@/utils/id';
import { logger } from '@/utils/logger';

import { AccountSession } from './AccountSession';
import { AuthService } from './AuthService';
import { CareService } from './CareService';
import { ConnectivityMonitor } from './ConnectivityMonitor';
import { ConsentService } from './ConsentService';
import { ProfileCache } from './ProfileCache';
import { ProfileRepository } from './ProfileRepository';
import { supabase } from './supabase';
import { DoseCalculator } from './DoseCalculator';
import { DeviceStatusReporter } from './DeviceStatusReporter';
import { DoseService } from './DoseService';
import { createFamilyServices, FamilyDashboardService } from './family';
import { HistoryService } from './HistoryService';
import { LabFileDevice } from './LabFileDevice';
import { LabFileLocator } from './LabFileLocator';
import { ExpoCacheFolder } from './cached-file';
import { FamilyLabResultRepository } from './FamilyLabResultRepository';
import { LabFileCache } from './LabFileCache';
import { LabFileSync } from './LabFileSync';
import { LabResultService } from './LabResultService';
import { MedicationService } from './MedicationService';
import { PdfExporter } from './PdfExporter';
import { SystemFileViewer } from './SystemFileViewer';
import { FileSharer } from './FileSharer';
import { LabShareService } from './LabShareService';
import { LabSync } from './LabSync';
import { NotificationService } from './NotificationService';
import {
  OfflineFirstDoseLogRepository,
  OfflineFirstLabResultRepository,
  OfflineFirstMedicationRepository,
  Outbox,
} from './Outbox';
import { PhotoService } from './PhotoService';
import { PhotoSync, PhotoUrls } from './PhotoSync';
import { systemClock } from './ports';
import { LocalDeviceStore } from './local/LocalDeviceStore';
import { UserScopedStore } from './local/UserScopedStore';
import { LocalDoseLogRepository } from './local/LocalDoseLogRepository';
import { LocalLabResultRepository } from './local/LocalLabResultRepository';
import { ReminderSettingsStore } from './local/ReminderSettingsStore';
import { ReminderSettingsService } from './ReminderSettingsService';
import { DoseAnnouncer } from './DoseAnnouncer';
import { SpeechService } from './SpeechService';
import { LocalMedicationRepository } from './local/LocalMedicationRepository';
import { RemoteLabResultRepository } from './RemoteLabResultRepository';
import { RemoteMedicationRepository } from './RemoteMedicationRepository';
import { backgroundSync } from './remote/BackgroundSync';
import { ExpoNetworkStatus } from './remote/ExpoNetworkStatus';
import { RealtimeMedicationChanges } from './remote/RealtimeMedicationChanges';
import { SupabaseFamilyAlerts } from './remote/SupabaseFamilyAlerts';
import { FamilyAlertsService } from './FamilyAlertsService';
import { SupabaseCareApi } from './remote/SupabaseCareApi';
import { SupabaseConsentApi } from './remote/SupabaseConsentApi';
import { SupabaseDeviceStatus } from './remote/SupabaseDeviceStatus';
import { SupabaseDoseLogRows } from './remote/SupabaseDoseLogRows';
import { SupabasePhotoStorage } from './remote/SupabasePhotoStorage';
import { SupabaseLabRows } from './remote/SupabaseLabRows';
import { SupabaseLabStorage } from './remote/SupabaseLabStorage';
import { SupabaseAccountDeletion } from './remote/SupabaseAccountDeletion';
import { SupabaseMedicationRows } from './remote/SupabaseMedicationRows';
import type { DoseLogRepository, MedicationRepository } from './repositories';
import { SyncService } from './SyncService';

// Kancaların ve durumun kullandığı tipler. Sınıflar dışarı açılmaz; yalnızca aşağıdaki
// hazır örnekler kullanılır.
export type { AuthService } from './AuthService';
export type { ConsentService, ConsentState } from './ConsentService';
export type { DoseService, DoseState } from './DoseService';
export type { FamilySnapshot, FamilySummary } from './family';
export type { DaySummary, HistoryDay } from './HistoryService';
export type { LabFileLocator } from './LabFileLocator';
export type { LabResultService, LabSource } from './LabResultService';
export type { LabShareService } from './LabShareService';
export type { LabSync } from './LabSync';
export type { MedicationChanges, MedicationService } from './MedicationService';
export type { NotificationPermissionStatus } from './NotificationService';
export type { SyncService } from './SyncService';

/**
 * Bağımlılıkların tek kurulduğu yer (composition root). Servisler depolamayı, saati,
 * bildirimi ve Supabase istemcisini constructor ile alır; somut sınıflar yalnızca burada
 * seçilir.
 *
 * Telefon önce kendine yazar (çevrimdışı da çalışır), değişiklik giden kutusuna girer ve
 * eşitleme sunucuya gönderir (ADR-022). Servisler bunu bilmez: cihaz repository'lerini
 * `OfflineFirst…` dekoratörleri sarar. Rıza yoksa eşitleme kapalıdır ve kutu büyümez.
 */
// Yerel veri kullanıcıya özeldir (ADR-027): ilaçlar, dozlar, kuyruk, eşitleme imleci ve rıza.
const userStore = new UserScopedStore(AsyncStorage);
const device = new LocalDeviceStore(userStore, systemClock);
const local = {
  medications: new LocalMedicationRepository(device),
  doseLogs: new LocalDoseLogRepository(device),
};
const outbox = new Outbox(userStore);
const medicationRows = new SupabaseMedicationRows(supabase);
export const photoService = new PhotoService();
const photoStorage = new SupabasePhotoStorage(supabase, (uri) => new File(uri).arrayBuffer());
const photoSync = new PhotoSync(photoStorage, photoService, systemClock);
/** Sunucudaki fotoğrafların imzalı adresleri (önbellekli). */
export const photoUrls = new PhotoUrls(photoStorage, systemClock);
const profileCache = new ProfileCache(AsyncStorage);
/** Kayıt yoksa ayar rolüne göre (Sade: sesli uyarı, diğerleri: normal ses; ADR-045). */
const reminderSettingsStore = new ReminderSettingsStore(userStore, async () => {
  try {
    const userId = (await authService.getSession())?.user.id;
    const profile = userId ? await profileCache.read(userId) : null;
    return defaultReminderSettings(profile?.role);
  } catch (error) {
    logger.warn('Rol okunamadı; normal bildirim sesi varsayıldı:', error);
    return defaultReminderSettings(null);
  }
});
// Plan doz kayıtlarını telefondan okur: onaylanan dozun ikinci hatırlatması kurulmaz (ADR-031).
export const notificationService = new NotificationService(
  Notifications,
  Platform.OS,
  systemClock,
  {
    doseLogs: async () => (await local.doseLogs.load()).items,
    settings: () => reminderSettingsStore.load(),
  },
);
export const reminderSettings = new ReminderSettingsService(
  reminderSettingsStore,
  notificationService,
);
/** Uygulama açıkken gelen doz bildirimini seçilen dilde okur (ADR-039). */
export const doseAnnouncer = new DoseAnnouncer(new SpeechService(), () =>
  reminderSettingsStore.load(),
);
/** Tahlil dosyaları telefonda (ADR-041) ve sunucuda özel `lab-files` kovasında. */
const labFiles = new LabFileDevice();
const labStorage = new SupabaseLabStorage(supabase, (uri) => new File(uri).arrayBuffer());
const labRows = new SupabaseLabRows(supabase);
const labFileSync = new LabFileSync(labStorage, labFiles, systemClock);
const localLabs = new LocalLabResultRepository(userStore, systemClock);
/** Tahlillerin eşitlemesi; aileden gelen tahliller dinleyicilere (ekran durumu) bildirilir. */
export const labSync = new LabSync({
  local: localLabs,
  remoteFor: (ownerId) => new RemoteLabResultRepository(labRows, ownerId, systemClock, labFileSync),
  rows: labRows,
  files: labFileSync,
  device: labFiles,
  outbox,
  store: userStore,
  now: systemClock,
});
export const syncService = new SyncService({
  local: local.medications,
  localDoseLogs: local.doseLogs,
  remoteFor: (ownerId) =>
    new RemoteMedicationRepository(medicationRows, ownerId, systemClock, photoSync),
  api: medicationRows,
  outbox,
  store: userStore,
  reminders: notificationService,
  labs: labSync,
});
const syncEnabled = () => syncService.isEnabled();
const repositories: { medications: MedicationRepository; doseLogs: DoseLogRepository } = {
  medications: new OfflineFirstMedicationRepository(
    local.medications,
    outbox,
    syncEnabled,
    systemClock,
  ),
  doseLogs: new OfflineFirstDoseLogRepository(
    local.doseLogs,
    local.medications,
    outbox,
    syncEnabled,
  ),
};
/** Bağlantı durumunun tek kaynağı: ekranlar, eşitleme ve servisler bunu kullanır. */
export const connectivity = new ConnectivityMonitor(new ExpoNetworkStatus());
const networkStatus = connectivity;
export const realtimeMedicationChanges = new RealtimeMedicationChanges(supabase);
const familyAlertsApi = new SupabaseFamilyAlerts(supabase);
/** Aile Paneli "Son uyarılar" ve "E-posta ile haber ver" (ADR-034). */
export const familyAlerts = new FamilyAlertsService(familyAlertsApi, systemClock);
/** Aile üyesine yeni uyarı düşünce haber verir (Realtime). */
export const subscribeToFamilyAlerts = (caregiverId: string, onChange: () => void) =>
  familyAlertsApi.subscribe(caregiverId, onChange);
export const doseCalculator = new DoseCalculator();
const doseLogRows = new SupabaseDoseLogRows(supabase);
const deviceStatus = new SupabaseDeviceStatus(supabase);
export const familyDashboard = new FamilyDashboardService(
  medicationRows,
  doseLogRows,
  doseCalculator,
  systemClock,
  deviceStatus,
);
// Hatırlatmalar her kurulduğunda ne zamana kadar sürdükleri sunucuya yazılır (rıza varsa).
const deviceStatusReporter = new DeviceStatusReporter(deviceStatus, syncService, systemClock);
notificationService.onCoverage((until, alert) => void deviceStatusReporter.report(until, alert));
/** Aile üyesinin yakını için servisler (depo sunucuda, hatırlatıcı boş). */
export const familyServicesFor = (patientId: string) =>
  createFamilyServices(
    {
      rows: medicationRows,
      doseRows: doseLogRows,
      photos: photoService,
      photoSync,
      realtime: realtimeMedicationChanges,
      now: systemClock,
    },
    patientId,
  );
export const careService = new CareService(new SupabaseCareApi(supabase), networkStatus);
export const consentService = new ConsentService(
  new SupabaseConsentApi(supabase, labFileSync),
  userStore,
  syncService,
  networkStatus,
  systemClock,
);
export const historyService = new HistoryService(doseCalculator);
export const adherenceReports = new AdherenceReportService(doseCalculator);
export const reportExporter = new PdfExporter();
/** PDF'i telefonun görüntüleyicisinde açma ve paylaşma (ADR-041, 8. karar). */
export const labShareService = new LabShareService(
  new SystemFileViewer(),
  new FileSharer(),
  reportExporter,
);
/** Aile: yakının rapor verisi (silinmiş ilaçlar dahil) sunucudan. */
export const familyReportData = (patientId: string, fromDate: string) =>
  familyServicesFor(patientId).reportData(fromDate);
export const doseService = new DoseService(
  repositories.doseLogs,
  notificationService,
  doseCalculator,
  systemClock,
);
// Uygulama açıkken gelen bildirim de gösterilsin. Uygulama açılırken bir kez çalışır.
notificationService.configure();
/** Sayfanın gösterilecek adresi: telefondaki dosya, yoksa `lab-files` kovasındaki imzalı adres. */
export const labFileLocator = new LabFileLocator(labFiles, new PhotoUrls(labStorage, systemClock));
/**
 * Hastanın kendi tahlilleri: önce telefona (`labResults` anahtarı), rıza varsa kuyrukla
 * sunucuya (ADR-041).
 */
export const labResultService = new LabResultService(
  new OfflineFirstLabResultRepository(localLabs, outbox, syncEnabled, systemClock),
  labFiles,
  systemClock,
  { newId: () => createId(systemClock()), author: null },
);
/**
 * Aile üyesinin yakını için tahliller (ADR-041, ADR-043): sunucuda, internet şartıyla.
 * Eklenen dosya yüklenince aile telefonundaki kopyası silinir; ekleyen aile üyesidir.
 */
export const familyLabServicesFor = (patientId: string, caregiverId: string) =>
  new LabResultService(
    new FamilyLabResultRepository(
      new RemoteLabResultRepository(labRows, patientId, systemClock, labFileSync),
      labFiles,
    ),
    labFiles,
    systemClock,
    { newId: () => createId(systemClock()), author: caregiverId },
  );
/** İndirilen tahlil dosyaları; açılışta 24 saatten eskiler silinir (ADR-043). */
const labFileCache = new LabFileCache(new ExpoCacheFolder(), systemClock);
labFileCache.removeExpired();
export const medicationService = new MedicationService(
  repositories,
  photoService,
  notificationService,
  systemClock,
);
/** Telefonun IANA saat dilimi; Intl veremezse null (profile yazılmaz). */
function deviceTimeZone(): string | null {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || null;
  } catch {
    return null;
  }
}
export const authService = new AuthService(
  supabase.auth,
  new ProfileRepository(supabase),
  profileCache,
  isSupabaseConfigured(),
  deviceTimeZone,
);

/**
 * Arka planda uyanınca React ağacı yoktur; sahip ve rıza burada okunur. Rıza yoksa
 * eşitleme açılmaz (ADR-021).
 */
/** Telefondaki etkin hesap: oturum değişince yerel depo, hatırlatmalar ve eşitleme ona geçer. */
/** Hesap silme (ADR-037): sunucuda fonksiyon, telefonda kullanıcıya özel bütün veri. */
export const accountDeletion = new AccountDeletionService({
  api: new SupabaseAccountDeletion(supabase),
  network: networkStatus,
  sync: syncService,
  reminders: notificationService,
  localData: {
    photoFiles: async () => {
      const [active, archived] = await Promise.all([
        local.medications.load(),
        local.medications.loadArchived(),
      ]);
      return [...active.items, ...archived].map((item) => item.photoFile).filter(Boolean);
    },
    labIds: async () => (await localLabs.load()).items.map((lab) => lab.id),
    removeUserData: (userId) => userStore.removeUserData(userId),
  },
  photos: { deletePhoto: async (fileName) => photoService.deletePhoto(fileName) },
  labFiles,
  labCache: labFileCache,
  signOut: () => authService.signOut(),
});
export const accountSession = new AccountSession({
  store: userStore,
  device,
  sync: syncService,
  reminders: notificationService,
  labCache: labFileCache,
  lastUser: AsyncStorage,
});
backgroundSync.define(async () => {
  const session = await authService.getSession();
  const userId = session?.user.id;
  // Arka plan görevi uygulama kapalıyken de çalışır; önce oturumdaki hesaba geçilir.
  await accountSession.activate(userId ?? null);
  if (!userId || (await consentService.current(userId)).status !== 'granted') return;
  syncService.setOwner(userId);
  syncService.start();
  await syncService.run();
});
void backgroundSync.register();
