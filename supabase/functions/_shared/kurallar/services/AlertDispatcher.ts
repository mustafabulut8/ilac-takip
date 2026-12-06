// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/services/AlertDispatcher.ts
import type { FamilyAlertFacts } from '../models/index.ts';
import { alertEmail } from '../utils/family-alert-text.ts';
import { formatTime } from '../utils/time.ts';
import { WallClock } from '../utils/wall-clock.ts';

/**
 * Aile uyarısını kanallara dağıtır (Strategy, ADR-034). Her kanal kendine uygun olup
 * olmadığına karar verir ve gönderir; dağıtıcı kanalları sırayla dener, birinin hatası
 * diğerini durdurmaz. Yeni kanal (ör. WhatsApp, ADR-029) tek sınıf olarak eklenir.
 * Saf sınıflardır; Edge Function'a `npm run paylas` ile kopyalanır.
 */

type AlertChannelKind = 'panel' | 'email';

/** Dağıtılacak uyarı: olay ve metin için hastanın bilgileri. */
export type AlertToSend = FamilyAlertFacts & {
  /** `family_alerts.id` */
  id: string;
  patientName: string;
  /** Hastanın saat dilimi; e-postadaki saatler buna göre yazılır. */
  timeZone: string;
  lastSyncedAt: string | null;
};

/** Uyarının gideceği aile üyesi. `emailsSentToday` aynı çalışmada artar. */
export type Recipient = {
  caregiverId: string;
  email: string | null;
  /** `notification_preferences.email_alerts`; satır yoksa açık. */
  emailAlerts: boolean;
  /** Son 24 saatte bu kişiye başarıyla giden e-posta sayısı. */
  emailsSentToday: number;
};

/** `alert_deliveries` satırı: hangi kanala gitti, hata verdi mi. */
export type Delivery = {
  alertId: string;
  caregiverId: string;
  channel: AlertChannelKind;
  error: string | null;
};

/** E-posta servisi (gerçeği Resend adaptörü, testte sahtesi). */
export interface EmailSender {
  send(message: { to: string; subject: string; text: string }): Promise<void>;
}

export interface AlertChannel {
  readonly kind: AlertChannelKind;
  isEnabledFor(recipient: Recipient, alert: AlertToSend): boolean;
  send(alert: AlertToSend, recipient: Recipient, now: Date): Promise<void>;
}

/** Aile Paneli: her zaman açık. Teslimat satırının kendisi paneldeki uyarıdır. */
export class PanelChannel implements AlertChannel {
  readonly kind = 'panel';

  isEnabledFor() {
    return true;
  }

  async send() {}
}

/**
 * E-posta: tercih açıksa, adres varsa ve günlük sınır dolmadıysa. Atlanan doz bilgi
 * niteliğindedir; yalnızca panelde görünür (ADR-040).
 */
export class EmailChannel implements AlertChannel {
  /** Aile üyesi başına günde en fazla bu kadar e-posta; sonrası yalnızca panel. */
  static readonly DAILY_LIMIT = 20;
  readonly kind = 'email';
  private readonly sender: EmailSender;

  constructor(sender: EmailSender) {
    this.sender = sender;
  }

  isEnabledFor(recipient: Recipient, alert: AlertToSend) {
    return (
      alert.kind !== 'skipped' &&
      recipient.emailAlerts &&
      !!recipient.email &&
      recipient.emailsSentToday < EmailChannel.DAILY_LIMIT
    );
  }

  async send(alert: AlertToSend, recipient: Recipient, now: Date) {
    const wall = new WallClock(alert.timeZone);
    const clock = (instant: Date) => {
      const local = wall.toWall(instant);
      return formatTime(local.getHours(), local.getMinutes());
    };
    const message = alertEmail({
      facts: alert,
      patientName: alert.patientName,
      clock,
      lastSyncedAt: alert.lastSyncedAt,
      now,
    });
    await this.sender.send({ to: recipient.email ?? '', ...message });
    recipient.emailsSentToday += 1;
  }
}

export class AlertDispatcher {
  private readonly channels: AlertChannel[];

  constructor(channels: AlertChannel[]) {
    this.channels = channels;
  }

  /**
   * `only` verilirse yalnızca o kanallar denenir: önceki çalışmada çökme veya başarısız
   * e-posta sonrası, zaten giden kanal yeniden gönderilmez.
   */
  async dispatch(
    alert: AlertToSend,
    recipient: Recipient,
    now: Date,
    only?: ReadonlySet<AlertChannelKind>,
  ): Promise<Delivery[]> {
    const deliveries: Delivery[] = [];
    for (const channel of this.channels) {
      if (only && !only.has(channel.kind)) continue;
      if (!channel.isEnabledFor(recipient, alert)) continue;
      let error: string | null = null;
      try {
        await channel.send(alert, recipient, now);
      } catch (caught) {
        error = caught instanceof Error ? caught.message : String(caught);
      }
      deliveries.push({
        alertId: alert.id,
        caregiverId: recipient.caregiverId,
        channel: channel.kind,
        error,
      });
    }
    return deliveries;
  }
}
