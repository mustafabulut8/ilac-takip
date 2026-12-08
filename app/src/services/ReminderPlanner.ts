import {
  doseAlertOf,
  isSkipped,
  type Dose,
  type DoseLog,
  type Medication,
  type ReminderAlert,
} from '@/models';
import { addDays, atTime, formatDate, parseDate } from '@/utils/date';
import { logger } from '@/utils/logger';
import { isScheduledOn, lastDayOf } from '@/utils/schedule';
import { clockWithLocative, formatTime, parseTime } from '@/utils/time';

import { DoseCalculator } from './DoseCalculator';

/**
 * Bildirimin içinde taşınan veri; dokununca hangi doza gidileceğini söyler. "Tekrar almayın"
 * bilgisinde boştur: dokununca onay sayfası açılmaz.
 */
type DoseNotificationData =
  | {
      medicationId: string;
      time: string;
      /** Ertelenen ve ikinci hatırlatmada: dozun asıl günü (gece yarısını geçebilir). */
      date?: string;
    }
  | Record<string, never>;

/** Planın doz kayıtlarına ve kullanıcının ayarına bağlı kısmı. */
export type PlanOptions = {
  /** Kayıtlı (alınan ve atlanan) dozlar. */
  doseLogs: DoseLog[];
  /** Ayarlar > Bildirimler > "İkinci hatırlatma" (ADR-031). */
  secondReminder: boolean;
  /** Genel uyarı türü (ADR-045); verilmezse normal bildirim sesi. */
  alert?: ReminderAlert;
};

/**
 * Kayıt ve ayar bilinmiyorsa (aile telefonu, eski çağrılar) ikinci hatırlatma kurulmaz:
 * hangi dozun onaylandığı bilinmeden kurulursa alınmış doz için de çalardı.
 */
const WITHOUT_LOGS: PlanOptions = { doseLogs: [], secondReminder: false };
const MINUTE_MS = 60 * 1000;
const DAY_MS = 24 * 60 * MINUTE_MS;
/** Doz saatinden bu kadar sonra ikinci hatırlatma; aynı anda doz kaçırılmış sayılır. */
const SECOND_AFTER_MS = 30 * MINUTE_MS;
/** Erken alınan dozun saatinde tekrarlanan hatırlatma yerine bu kadar gün tek tek kurulur. */
const REPLACEMENT_DAYS = 7;

/** Bildirimin başlığı, metni ve dokununca açılacak doz. */
export type ReminderContent = {
  title: string;
  body: string;
  data: DoseNotificationData;
  /**
   * `dose`: ilk ve ikinci hatırlatma, seçilen "İlaç vakti" sesini çalar. `info`: "Tekrar
   * almayın"; ilacı almaması gereken anda "İlaç vakti" demek tehlikeli, standart ses çalar
   * (ADR-039).
   */
  kind: 'dose' | 'info';
  /**
   * Bildirimin uyarısı (ADR-045): sesli, normal ses ya da sessiz. Doz hatırlatmasında
   * genel ayar ile ilaç ayarından (`doseAlertOf`), bilgide yalnızca genel ayardan gelir.
   */
  alert: DeliveredAlert;
};

/** Kurulan bildirimin uyarısı; "kapalı" olan hiç kurulmaz. */
export type DeliveredAlert = Exclude<ReminderAlert, 'off'>;

/**
 * Bildirimin ne zaman geleceği. Bildirim kütüphanesinden bağımsızdır; cihaza kurarken
 * NotificationService bunu kütüphanenin biçimine çevirir (Adapter).
 */
export type ReminderTrigger =
  | { kind: 'daily'; hour: number; minute: number }
  /** `weekday`: 1 = Pazar … 7 = Cumartesi (bildirim kütüphanesinin sayımı). */
  | { kind: 'weekly'; weekday: number; hour: number; minute: number }
  | { kind: 'date'; date: Date };

/** Cihaza kurulacak tek bir hatırlatma. */
export type Reminder = {
  identifier: string;
  content: ReminderContent;
  trigger: ReminderTrigger;
  /** Yalnızca süreli ilaçlarda: bildirimin geleceği an. */
  at?: Date;
};

/**
 * Hangi hatırlatmanın ne zaman kurulacağını hesaplar. Saf sınıftır: cihaza ve bildirim
 * kütüphanesine dokunmaz,
 * yalnızca ilaç listesinden ve verilen andan bildirim listesi üretir. Kurmak ve
 * eşitlemek NotificationService'in işidir.
 */
export class ReminderPlanner {
  /** Saf hesap; doz hesabıyla aynı kurallar (hangi doz var, hangisi kayıtlı). */
  private readonly doses = new DoseCalculator();
  static readonly CHANNEL_ID = 'ilac-hatirlatma';
  /** iOS en fazla 64 bekleyen bildirim tutar; erteleme ve test için yer bırakılır. */
  static readonly MAX_PENDING = 60;
  /** Sınıra sığmayan planda kurulu son hatırlatmanın kimlik eki. */
  static readonly LAST_SUFFIX = '-son';

  /** Her gün tekrarlanan hatırlatmanın kimliği; diğer türlerde sonuna ek gelir. */
  static notificationId(medicationId: string, time: string) {
    return `${medicationId}-${time}`;
  }

  /**
   * Doz bildiriminin başlığı, metni ve dokunulunca açılacak doz. `alert` verilmezse
   * (erteleme, test) gönderen taraf ilacın etkin uyarısını sonradan yazar.
   */
  doseContent(
    medication: Medication,
    time: string,
    date?: string,
    alert: DeliveredAlert = 'sound',
  ): ReminderContent {
    const data: DoseNotificationData = { medicationId: medication.id, time, ...(date && { date }) };
    return {
      title: `İlaç saati: ${medication.name}`,
      body: `${time} dozunuz: ${medication.dose}. Onaylamak için dokunun.`,
      data,
      kind: 'dose',
      alert,
    };
  }

  /** Ayarlar'daki "Dinle" için örnek bildirim (ADR-045); dokununca doz açılmaz. */
  previewContent(alert: DeliveredAlert): ReminderContent {
    const body = 'İlaç vaktinde bildirim böyle gelir.';
    return { title: 'Örnek hatırlatma', body, data: {}, kind: 'dose', alert };
  }

  /**
   * Cihazda olması gereken hatırlatmalar. Sürekli ilaçlar tekrarlanan bildirimdir.
   * Süreli ilaçlar bitince susmalı, bu yüzden gün gün kurulur; sınıra sığmayanlar
   * uygulama her açıldığında eşitlemeyle tamamlanır.
   */
  plan(medications: Medication[], now: Date, options: PlanOptions = WITHOUT_LOGS): Reminder[] {
    return this.planWithCoverage(medications, now, options).reminders;
  }

  /**
   * Plan ve hatırlatmaların ne zamana kadar kurulu olduğu. Sınıra sığmayan süreli
   * hatırlatmalar varsa en yakın olanlar kurulur; sonuncusu "Uygulamayı açın" der ve
   * `remindersUntil` onun anıdır (aile paneli 48 saatten az kalınca uyarır). Hepsi
   * sığıyorsa ya da yalnızca tekrarlanan hatırlatmalar varsa `remindersUntil` boştur.
   */
  planWithCoverage(
    medications: Medication[],
    now: Date,
    options: PlanOptions = WITHOUT_LOGS,
  ): { reminders: Reminder[]; remindersUntil: Date | null } {
    const general = options.alert ?? 'sound';
    // "Hatırlatma istemiyorum": hiçbir bildirim, "Tekrar almayın" da (ADR-045).
    if (general === 'off') return { reminders: [], remindersUntil: null };
    // Hatırlatması kapalı ilaçlar plana ve 60'lık bütçeye girmez; erken alınan dozun
    // "Tekrar almayın" bilgisi ilaç ayarından etkilenmez.
    const reminded = medications.filter(
      (medication) => doseAlertOf({ alert: general }, medication.reminder) !== 'off',
    );
    const today = this.doses.getDosesOn(now, medications, options.doseLogs, now);
    // Bugün saati gelmeden kaydedilen (erken alınan veya önceden atlanan) dozlar.
    const settledEarly = today.filter(
      (dose) => this.isLogged(dose) && atTime(now, dose.time).getTime() > now.getTime(),
    );
    const settledKeys = new Set(settledEarly.map((dose) => keyOf(dose.medication.id, dose.time)));

    const fixed = [
      ...reminded
        .filter((medication) => medication.duration.kind === 'continuous')
        .flatMap((medication) =>
          medication.times
            .filter((time) => !settledKeys.has(keyOf(medication.id, time)))
            .flatMap((time) => this.repeatingReminders(medication, time)),
        ),
      ...settledEarly.flatMap((dose) => this.dontRepeatReminder(dose, options.doseLogs, general)),
    ];
    const dated = [
      ...reminded
        .filter((medication) => medication.duration.kind === 'days')
        .flatMap((medication) => this.datedReminders(medication, now))
        .filter((reminder) => !this.isLoggedReminder(reminder, options.doseLogs)),
      ...settledEarly
        .filter((dose) => reminded.includes(dose.medication))
        .filter((dose) => dose.medication.duration.kind === 'continuous')
        .flatMap((dose) => this.replacementReminders(dose.medication, dose.time, now)),
    ].sort((a, b) => (a.at?.getTime() ?? 0) - (b.at?.getTime() ?? 0));
    const seconds = options.secondReminder ? this.secondReminders(reminded, now, options) : [];
    return this.withinBudget(
      this.withAlerts(fixed, medications, general),
      this.withAlerts(dated, medications, general),
      this.withAlerts(seconds, medications, general),
      now,
    );
  }

  /** Doz hatırlatmasına ilacın etkin uyarısını yazar; bilgi bildirimi kendi uyarısını taşır. */
  private withAlerts(
    reminders: Reminder[],
    medications: Medication[],
    general: DeliveredAlert,
  ): Reminder[] {
    return reminders.map((reminder) => {
      const { data, kind } = reminder.content;
      if (kind !== 'dose' || !('medicationId' in data)) return reminder;
      const medication = medications.find((item) => item.id === data.medicationId);
      const alert = doseAlertOf({ alert: general }, medication?.reminder);
      return {
        ...reminder,
        content: { ...reminder.content, alert: alert === 'off' ? 'silent' : alert },
      };
    });
  }

  /**
   * 60 bildirimlik bütçe (ADR-026, ADR-031). Sıra: tekrarlanan ve bilgi bildirimleri,
   * 24 saat içindeki süreli ilk hatırlatmalar, 24 saat içindeki ikinci hatırlatmalar,
   * kalan süreli ilk hatırlatmalar en yakından. Sığmayan ilk hatırlatma varsa kurulu son ilk
   * hatırlatma "Uygulamayı açın" der; `remindersUntil` onun anıdır.
   */
  private withinBudget(fixed: Reminder[], dated: Reminder[], seconds: Reminder[], now: Date) {
    const horizon = now.getTime() + DAY_MS;
    const near = dated.filter((reminder) => (reminder.at?.getTime() ?? 0) <= horizon);
    const far = dated.filter((reminder) => (reminder.at?.getTime() ?? 0) > horizon);
    const ordered = [...near, ...seconds, ...far];
    const room = Math.max(ReminderPlanner.MAX_PENDING - fixed.length, 0);
    const kept = ordered.slice(0, room);
    const firstsDropped = ordered.slice(room).some((reminder) => !seconds.includes(reminder));
    if (!firstsDropped) return { reminders: [...fixed, ...kept], remindersUntil: null };

    logger.info(`${ordered.length - room} süreli hatırlatma sonraki açılışta kurulacak.`);
    const lastFirst = kept.findLastIndex((reminder) => !seconds.includes(reminder));
    const last = kept[lastFirst];
    if (!last) return { reminders: [...fixed, ...kept], remindersUntil: null };
    kept[lastFirst] = this.openAppReminder(last);
    return { reminders: [...fixed, ...kept], remindersUntil: last.at ?? null };
  }

  private isLogged(dose: Dose) {
    return dose.status === 'alindi' || dose.status === 'atlandi';
  }

  /** Süreli ilacın bu hatırlatmasının dozu zaten kayıtlı mı (erken alındı veya atlandı)? */
  private isLoggedReminder(reminder: Reminder, doseLogs: DoseLog[]) {
    const data = reminder.content.data;
    if (!('medicationId' in data) || !reminder.at) return false;
    const id = this.doses.logIdOf(data.medicationId, formatDate(reminder.at), data.time);
    return doseLogs.some((log) => log.id === id);
  }

  /** Erken alınan dozun saatinde: "… dozunu 06:30'da aldınız. Tekrar almayın." */
  private dontRepeatReminder(dose: Dose, doseLogs: DoseLog[], general: DeliveredAlert): Reminder[] {
    const log = doseLogs.find(
      (item) => item.id === this.doses.logIdOf(dose.medication.id, dose.date, dose.time),
    );
    const takenAt = log && !isSkipped(log) ? new Date(log.takenAt) : null;
    if (!takenAt || Number.isNaN(takenAt.getTime())) return [];
    const at = atTime(parseDate(dose.date) ?? takenAt, dose.time);
    const taken = clockWithLocative(formatTime(takenAt.getHours(), takenAt.getMinutes()));
    const { name } = dose.medication;
    return [
      {
        identifier: `${ReminderPlanner.notificationId(dose.medication.id, dose.time)}-${dose.date}-bilgi`,
        content: {
          title: `${name}: tekrar almayın`,
          body: `${name} dozunu ${taken} aldınız. Tekrar almayın.`,
          data: {},
          kind: 'info',
          // "İlaç vakti" demez: genel ayar sessiz değilse telefonun sesi (ADR-039).
          alert: general === 'silent' ? 'silent' : 'sound',
        },
        trigger: { kind: 'date', date: at },
        at,
      },
    ];
  }

  /**
   * Tekrarlanan bildirimin tek günü iptal edilemez. Bugünkü dozu erken kaydedilen saat için
   * tekrarlanan bildirim yerine sonraki 7 günün hatırlatmaları tek tek kurulur; saat geçince
   * plan tekrarlanana döner.
   */
  private replacementReminders(medication: Medication, time: string, now: Date): Reminder[] {
    return Array.from({ length: REPLACEMENT_DAYS }, (_, index) => addDays(now, index + 1))
      .filter((day) => isScheduledOn(medication, day))
      .map((day) => this.datedReminder(medication, time, day, atTime(day, time)));
  }

  /** Önümüzdeki 24 saatte bekleyen her doz için, saatinden 30 dakika sonra (ADR-031). */
  private secondReminders(medications: Medication[], now: Date, options: PlanOptions) {
    const horizon = now.getTime() + DAY_MS;
    return [now, addDays(now, 1)]
      .flatMap((day) => this.doses.getDosesOn(day, medications, options.doseLogs, now))
      .filter((dose) => dose.status === 'bekliyor')
      .map((dose) => ({
        dose,
        at: new Date(atTime(parseDate(dose.date) ?? now, dose.time).getTime() + SECOND_AFTER_MS),
      }))
      .filter(({ at }) => at.getTime() > now.getTime() && at.getTime() <= horizon)
      .map(({ dose, at }): Reminder => this.secondReminder(dose, at));
  }

  private secondReminder({ medication, time, date }: Dose, at: Date): Reminder {
    return {
      identifier: `${ReminderPlanner.notificationId(medication.id, time)}-${date}-t2`,
      content: {
        title: `Hatırlatma: ${medication.name}`,
        body: `${time} dozunuz henüz alınmadı. Onaylamak için dokunun.`,
        data: { medicationId: medication.id, time, date },
        kind: 'dose',
        alert: 'sound',
      },
      trigger: { kind: 'date', date: at },
      at,
    };
  }

  /** Kurulu son hatırlatma: dozu söyler ve sonrakiler için uygulamanın açılmasını ister. */
  private openAppReminder(reminder: Reminder): Reminder {
    return {
      ...reminder,
      identifier: `${reminder.identifier}${ReminderPlanner.LAST_SUFFIX}`,
      content: {
        ...reminder.content,
        body: `${reminder.content.body} Sonraki hatırlatmalar için Uygulamayı açın.`,
      },
    };
  }

  private repeatingReminders(medication: Medication, time: string): Reminder[] {
    const { schedule } = medication;
    const identifier = ReminderPlanner.notificationId(medication.id, time);
    const content = this.doseContent(medication, time);
    const clock = parseTime(time);

    if (schedule.kind === 'daily') {
      return [{ identifier, content, trigger: { kind: 'daily', ...clock } }];
    }
    return schedule.days.map((day) => ({
      identifier: `${identifier}-g${day}`,
      content,
      // Bildirim kütüphanesi haftayı 1 = Pazar ile başlatır; Date.getDay'de Pazar 0'dır.
      trigger: { kind: 'weekly', weekday: day + 1, ...clock },
    }));
  }

  private datedReminders(medication: Medication, now: Date): Reminder[] {
    const last = lastDayOf(medication);
    const start = parseDate(medication.startDate);
    if (!last || !start) return [];

    const reminders: Reminder[] = [];
    for (let day = start > now ? start : addDays(now, 0); day <= last; day = addDays(day, 1)) {
      if (!isScheduledOn(medication, day)) continue;
      for (const time of medication.times) {
        const date = atTime(day, time);
        if (date > now) reminders.push(this.datedReminder(medication, time, day, date));
      }
    }
    return reminders;
  }

  private datedReminder(medication: Medication, time: string, day: Date, at: Date): Reminder {
    const id = ReminderPlanner.notificationId(medication.id, time);
    return {
      identifier: `${id}-${formatDate(day)}`,
      content: this.doseContent(medication, time),
      trigger: { kind: 'date', date: at },
      at,
    };
  }
}

/** İlaç ve saat çifti; erken kaydedilen dozun tekrarlanan hatırlatmasını bulmak için. */
function keyOf(medicationId: string, time: string) {
  return `${medicationId}@${time}`;
}
