import * as Notifications from 'expo-notifications';

import { NotificationError } from '@/errors';
import { soundFileOf, type Dose, type Medication, type NotificationSound } from '@/models';
import { formatDate, parseDate } from '@/utils/date';
import { logger } from '@/utils/logger';
import { isValidTime } from '@/utils/time';

import { reminderSoundOf, SOUND_CHANNELS } from './notification-sound';
import type {
  Clock,
  ReminderContext,
  ReminderScheduler,
  DoseReminders,
  SyncOptions,
} from './ports';
import {
  ReminderPlanner,
  type Reminder,
  type PlanOptions,
  type ReminderContent,
  type ReminderTrigger,
} from './ReminderPlanner';

/** Bildirime dokununca açılacak ALDIM sayfasının parametreleri. */
export type DoseTarget = { medicationId: string; time: string; date: string };

/** Uygulama açıkken gelen doz bildirimi (sesli okuma için, ADR-039). */
export type DoseArrival = { medicationId: string; time: string };

/** expo-notifications'ın kullandığımız kısmı; testte sahte nesne verilebilir. */
export type NotificationsApi = Pick<
  typeof Notifications,
  | 'setNotificationHandler'
  | 'setNotificationChannelAsync'
  | 'getPermissionsAsync'
  | 'requestPermissionsAsync'
  | 'scheduleNotificationAsync'
  | 'getAllScheduledNotificationsAsync'
  | 'cancelScheduledNotificationAsync'
  | 'getLastNotificationResponse'
  | 'addNotificationResponseReceivedListener'
  | 'clearLastNotificationResponseAsync'
  | 'addNotificationReceivedListener'
>;

export type NotificationPermissionStatus = 'granted' | 'undetermined' | 'denied';

/**
 * Yerel bildirim sistemiyle konuşan tek sınıf (adaptör): izin, kanal, planın cihaza
 * kurulması ve eşitlenmesi, erteleme ve dokunuşlar. Hangi bildirimin ne zaman kurulacağını
 * ReminderPlanner hesaplar. Ağ gerektirmez.
 */
export class NotificationService implements ReminderScheduler, DoseReminders {
  private static readonly TEST_DELAY_SECONDS = 60;
  private static readonly TEST_ID_PREFIX = 'test-';
  private static readonly SNOOZE_ID_PREFIX = 'ertele-';
  static readonly SNOOZE_MINUTES = 10;

  private readonly api: NotificationsApi;
  private readonly platform: string;
  private readonly now: Clock;
  /** Saf hesap; tek uygulaması olduğu ve testte sahtesi gerekmediği için burada kurulur. */
  private readonly planner = new ReminderPlanner();
  /** Son işlenen dokunuş; aynı dokunuş iki kez sayfa açmasın. */
  private lastHandledTapKey: string | null = null;

  private coverageListener?: (remindersUntil: Date | null) => void;

  private readonly context?: ReminderContext;

  /**
   * `context` verilmezse (aile telefonu, eski testler) plan doz kayıtlarını bilmez; ikinci
   * hatırlatma ve "tekrar almayın" kurulmaz.
   */
  constructor(api: NotificationsApi, platform: string, now: Clock, context?: ReminderContext) {
    this.api = api;
    this.platform = platform;
    this.now = now;
    this.context = context;
  }

  /** Belirleyici kimlik: aynı doz yeniden ertelenirse bildirim çoğalmaz. */
  static snoozeId(medicationId: string, date: string, time: string) {
    return `${NotificationService.SNOOZE_ID_PREFIX}${medicationId}_${date}_${time}`;
  }

  /**
   * iOS bildirim tarihini saniye, Android milisaniye olarak verir.
   * 1e12 ms 2001 yılına denk gelir; ondan küçük değerler saniye sayılır.
   */
  static normalizeDate(timestamp: number): Date {
    return new Date(timestamp < 1e12 ? timestamp * 1000 : timestamp);
  }

  /**
   * Uygulama açıkken de bildirimin görünmesini sağlar; açılışta bir kez çağrılır. Doz
   * bildirimi o anda sesli okunacaksa (Türkçe veya İngilizce ses) bildirim sesi çalmaz;
   * ikisi üst üste binmesin (ADR-039).
   */
  configure() {
    this.api.setNotificationHandler({
      handleNotification: async (notification) => {
        const spoken =
          NotificationService.arrivalOf(notification) !== null &&
          (await this.currentSound()) !== 'default';
        return {
          shouldShowBanner: true,
          shouldShowList: true,
          shouldPlaySound: !spoken,
          shouldSetBadge: false,
        };
      },
    });
  }

  /**
   * İzin durumu: verildi, henüz sorulmadı (veya yeniden sorulabilir) ya da reddedildi.
   * Reddedildiyse izin yalnızca telefonun Ayarlar'ından açılabilir.
   */
  async permissionStatus(): Promise<NotificationPermissionStatus> {
    const { granted, canAskAgain } = await this.api.getPermissionsAsync();
    if (granted) return 'granted';
    return canAskAgain ? 'undetermined' : 'denied';
  }

  async hasPermission() {
    const { granted } = await this.api.getPermissionsAsync();
    return granted;
  }

  async requestPermission() {
    await this.ensureChannel();
    const { granted } = await this.api.requestPermissionsAsync();
    return granted;
  }

  /** İlaç silinince veya değişince onun bütün hatırlatmaları (ertelenenler dahil) kaldırılır. */
  /** Hesap değişince önceki kullanıcının bütün hatırlatmaları (ertelenenler dahil) kaldırılır. */
  async clearAll() {
    const scheduled = await this.api.getAllScheduledNotificationsAsync();
    await Promise.all(
      scheduled.map((request) => this.api.cancelScheduledNotificationAsync(request.identifier)),
    );
  }

  async cancelMedication(medication: Medication) {
    const scheduled = await this.api.getAllScheduledNotificationsAsync();
    await Promise.all(
      scheduled
        .map((request) => request.identifier)
        .filter(
          (id) =>
            id.startsWith(`${medication.id}-`) ||
            id.startsWith(`${NotificationService.SNOOZE_ID_PREFIX}${medication.id}_`),
        )
        .map((id) => this.api.cancelScheduledNotificationAsync(id)),
    );
  }

  /**
   * Cihazdaki plan kayıtlı veriyle eşitlenir; ağ gerektirmez.
   * Bekleyen test ve erteleme bildirimlerine dokunulmaz.
   */
  /**
   * Her kurulumdan sonra hatırlatmaların ne zamana kadar kurulu olduğu bildirilir
   * (`null`: bitmiyor). Telefon durumu sunucuya böyle gider (DeviceStatusReporter).
   */
  onCoverage(listener: (remindersUntil: Date | null) => void) {
    this.coverageListener = listener;
  }

  /**
   * Planı cihaza eşitler: fazlaları siler, eksikleri kurar. `rescheduleAll` ile kurulu
   * hatırlatmalar da silinip yeniden kurulur; kimlik aynı kaldığı için ses değişikliği
   * başka türlü fark edilmez (ADR-039).
   */
  async sync(medications: Medication[], { rescheduleAll = false }: SyncOptions = {}) {
    try {
      await this.ensureChannel();
      const scheduled = await this.api.getAllScheduledNotificationsAsync();
      const scheduledIds = new Set(scheduled.map((request) => request.identifier));
      const { options, sound } = await this.planInputs();
      const { reminders: expected, remindersUntil } = this.planner.planWithCoverage(
        medications,
        this.now(),
        options,
      );
      const expectedIds = new Set(expected.map((reminder) => reminder.identifier));
      const keep = (id: string) => expectedIds.has(id) && !rescheduleAll;

      await Promise.all(
        [...scheduledIds]
          .filter((id) => !keep(id) && !this.isOneOff(id))
          .map((id) => this.api.cancelScheduledNotificationAsync(id)),
      );
      await Promise.all(
        expected
          .filter(({ identifier }) => !scheduledIds.has(identifier) || !keep(identifier))
          .map((reminder) => this.api.scheduleNotificationAsync(this.requestOf(reminder, sound))),
      );
      this.coverageListener?.(remindersUntil);
    } catch (error) {
      throw new NotificationError(
        'Bildirim planlanamadı',
        'Hatırlatma kurulamadı. Bildirim iznini kontrol edin.',
        { cause: error },
      );
    }
  }

  /** "10 dakika sonra hatırlat": tek seferlik bildirim. Doz saati ve durumu değişmez. */
  async snooze({ medication, date, time }: Pick<Dose, 'medication' | 'date' | 'time'>) {
    const failed = 'Hatırlatma ertelenemedi. Bildirim iznini kontrol edin.';
    // İzin yokken iOS planlamayı hatasız kabul eder ama bildirim hiç gelmez.
    if (!(await this.hasPermission())) {
      throw new NotificationError('Bildirim izni yok', failed);
    }
    try {
      await this.scheduleAfter(
        NotificationService.snoozeId(medication.id, date, time),
        this.planner.doseContent(medication, time, date),
        NotificationService.SNOOZE_MINUTES * 60,
      );
    } catch (error) {
      throw new NotificationError('Bildirim ertelenemedi', failed, { cause: error });
    }
  }

  /** Doz onaylanınca ertelenmiş bildirimi artık gelmemeli. */
  async cancelSnooze(medicationId: string, date: string, time: string) {
    await this.api.cancelScheduledNotificationAsync(
      NotificationService.snoozeId(medicationId, date, time),
    );
  }

  async scheduleTest({ medication, time }: Dose) {
    await this.scheduleAfter(
      `${NotificationService.TEST_ID_PREFIX}${this.now().getTime()}`,
      this.planner.doseContent(medication, time),
      NotificationService.TEST_DELAY_SECONDS,
    );
  }

  /**
   * Uygulama açıkken gelen doz bildirimlerini dinler (sesli okuma için). "Tekrar almayın"
   * bildiriminin verisi boştur, bildirilmez. Dönen fonksiyon dinlemeyi bırakır.
   */
  subscribeToDoseArrivals(onArrive: (arrival: DoseArrival) => void): () => void {
    const subscription = this.api.addNotificationReceivedListener((notification) => {
      const arrival = NotificationService.arrivalOf(notification);
      if (arrival) onArrive(arrival);
    });
    return () => subscription.remove();
  }

  /** Bildirimin doz verisi; eksik veya bozuksa (bilgi bildirimi dahil) `null`. */
  private static arrivalOf(notification: Notifications.Notification): DoseArrival | null {
    const data: Record<string, unknown> = notification.request.content.data ?? {};
    const { medicationId, time } = data;
    if (typeof medicationId !== 'string' || !medicationId || !isValidTime(time)) return null;
    return { medicationId, time };
  }

  /**
   * Dokunulan bildirimden açılacak dozu çıkarır. Doz, açılış gününe değil
   * bildirimin geldiği güne yazılır. Veri eksik veya bozuksa `null` döner.
   */
  doseTargetFromResponse(response: Notifications.NotificationResponse): DoseTarget | null {
    if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER) return null;

    const data: Record<string, unknown> = response.notification.request.content.data ?? {};
    const { medicationId, time, date: snoozedDate } = data;
    if (typeof medicationId !== 'string' || !medicationId || !isValidTime(time)) return null;

    const sentDate = formatDate(NotificationService.normalizeDate(response.notification.date));
    const date = parseDate(snoozedDate) ? (snoozedDate as string) : sentDate;
    return { medicationId, time, date };
  }

  /**
   * Doz bildirimine dokunuşları dinler. Uygulama kapalıyken gelen son dokunuş da
   * hemen bildirilir. Dönen fonksiyon dinlemeyi bırakır.
   */
  subscribeToDoseTaps(onTap: (target: DoseTarget) => void): () => void {
    const handle = (response: Notifications.NotificationResponse | null) => {
      if (!response) return;
      const key = `${response.notification.request.identifier}@${response.notification.date}`;
      if (key === this.lastHandledTapKey) return;

      const target = this.doseTargetFromResponse(response);
      if (!target) return;
      this.lastHandledTapKey = key;
      onTap(target);
      // Temizlenmezse aynı sayfa uygulama her açıldığında yeniden gelir.
      this.api.clearLastNotificationResponseAsync();
    };

    handle(this.api.getLastNotificationResponse());
    const subscription = this.api.addNotificationResponseReceivedListener(handle);
    return () => subscription.remove();
  }

  /** Android 13 izin penceresi kanal olmadan çıkmaz; kanal ayarları sonradan değiştirilemez. */
  /** Planlayıcının hatırlatmasını bildirim kütüphanesinin isteğine çevirir (Adapter). */
  private requestOf(
    { identifier, content: { kind, ...content }, trigger }: Reminder,
    sound: NotificationSound,
  ): Notifications.NotificationRequestInput {
    const audio = reminderSoundOf({ kind }, sound);
    return {
      identifier,
      content: { ...content, sound: audio.sound },
      trigger: this.triggerOf(trigger, audio.channelId),
    };
  }

  /** Erteleme ve test: seçilen sesle, `seconds` sonra bir kez gelen bildirim. */
  private async scheduleAfter(identifier: string, content: ReminderContent, seconds: number) {
    await this.ensureChannel();
    const { kind, ...rest } = content;
    const audio = reminderSoundOf({ kind }, await this.currentSound());
    await this.api.scheduleNotificationAsync({
      identifier,
      content: { ...rest, sound: audio.sound },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds,
        channelId: audio.channelId,
      },
    });
  }

  private triggerOf(
    trigger: ReminderTrigger,
    channelId: string,
  ): Notifications.SchedulableNotificationTriggerInput {
    const types = Notifications.SchedulableTriggerInputTypes;
    switch (trigger.kind) {
      case 'daily':
        return { type: types.DAILY, hour: trigger.hour, minute: trigger.minute, channelId };
      case 'weekly':
        return {
          type: types.WEEKLY,
          weekday: trigger.weekday,
          hour: trigger.hour,
          minute: trigger.minute,
          channelId,
        };
      case 'date':
        return { type: types.DATE, date: trigger.date, channelId };
    }
  }

  private async ensureChannel() {
    if (this.platform !== 'android') return;
    for (const sound of ['default', 'tr', 'en'] as const) {
      const { id, name } = SOUND_CHANNELS[sound];
      const file = soundFileOf(sound);
      await this.api.setNotificationChannelAsync(id, {
        name,
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 250, 500],
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
        ...(file && { sound: file }),
      });
    }
  }

  /** Tek seferlik bildirimler eşitlemede silinmez. */
  /** Kayıtlar ve ayar; okunamazsa plan onlarsız kurulur (ilk hatırlatmalar yine kurulur). */
  private async planInputs(): Promise<{
    options: PlanOptions | undefined;
    sound: NotificationSound;
  }> {
    if (!this.context) return { options: undefined, sound: 'default' };
    try {
      const [doseLogs, { secondReminder, sound }] = await Promise.all([
        this.context.doseLogs(),
        this.context.settings(),
      ]);
      return { options: { doseLogs, secondReminder }, sound };
    } catch (error) {
      logger.warn('Doz kayıtları veya ayarlar okunamadı; ikinci hatırlatma kurulmadı:', error);
      return { options: undefined, sound: 'default' };
    }
  }

  /** Seçilen ses; ayar bilinmiyorsa (aile telefonu, okuma hatası) standart ses. */
  private async currentSound(): Promise<NotificationSound> {
    if (!this.context) return 'default';
    try {
      return (await this.context.settings()).sound;
    } catch (error) {
      logger.warn('Bildirim sesi okunamadı; standart ses kullanıldı:', error);
      return 'default';
    }
  }

  private isOneOff(id: string) {
    return (
      id.startsWith(NotificationService.TEST_ID_PREFIX) ||
      id.startsWith(NotificationService.SNOOZE_ID_PREFIX)
    );
  }
}
