import type { Clock } from './ports';
import type { FamilyAlertsApi } from './remote-ports';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Aile tarafı uyarılar (ADR-034): Aile Paneli'ndeki "Son uyarılar" (son 24 saatin
 * görülmemiş panel teslimatları) ve "E-posta ile haber ver" tercihi. Uyarıyı sunucu görevi
 * üretir; burada yalnızca okunur, "Gördüm" işaretlenir ve tercih yazılır.
 */
export class FamilyAlertsService {
  private readonly api: FamilyAlertsApi;
  private readonly now: Clock;

  constructor(api: FamilyAlertsApi, now: Clock) {
    this.api = api;
    this.now = now;
  }

  /** Son 24 saatin görülmemiş uyarıları; en yenisi üstte. */
  async recent() {
    const since = new Date(this.now().getTime() - DAY_MS).toISOString();
    const alerts = await this.api.unseenSince(since);
    return [...alerts].sort((a, b) => Date.parse(b.sentAt) - Date.parse(a.sentAt));
  }

  markSeen(deliveryId: string) {
    return this.api.markSeen(deliveryId, this.now().toISOString());
  }

  /** Tercih satırı yoksa e-posta açıktır (onaylanan karar 1). */
  async emailAlerts(userId: string) {
    return (await this.api.emailAlerts(userId)) ?? true;
  }

  setEmailAlerts(userId: string, enabled: boolean) {
    return this.api.setEmailAlerts(userId, enabled);
  }
}
