/** Telefonun ağ durumunu okuyan ve değişince haber veren yerel taraf (gerçeği: expo-network). */
export interface NetworkProbe {
  isOnline(): Promise<boolean>;
  onChange(listener: (online: boolean) => void): () => void;
}

type Listener = (online: boolean) => void;

/**
 * Bağlantı durumunun tek kaynağı. Bütün ekranlar ve eşitleme aynı durumu görür.
 *
 * Yerel olaya tek başına güvenilmez: iOS askıdaki uygulamaya olayı teslim etmeyebilir,
 * simülatörde olay eski değeri taşıyabilir. Bu yüzden her olayda, öne gelişte (`recheck`)
 * ve çevrimdışıyken aralıklarla durum taze okunur. Çevrimdışından çevrimiçine her geçiş
 * `onReconnect` dinleyicilerine bildirilir (kuyruk o an gönderilir).
 */
export class ConnectivityMonitor {
  /** Çevrimdışıyken durum bu aralıkla yeniden okunur. */
  static readonly OFFLINE_POLL_MS = 5000;

  private readonly probe: NetworkProbe;
  private readonly listeners = new Set<Listener>();
  private readonly reconnectListeners = new Set<() => void>();
  /** Son bilinen durum; ilk okumadan önce çevrimiçi sayılır (uyarı boşuna yanıp sönmesin). */
  private online = true;
  private stopNative: (() => void) | null = null;
  private poll: ReturnType<typeof setInterval> | null = null;

  constructor(probe: NetworkProbe) {
    this.probe = probe;
  }

  current() {
    return this.online;
  }

  /** Durum değişince haber verir; dönen fonksiyon bırakır. */
  subscribe(listener: Listener) {
    this.listeners.add(listener);
    this.ensureStarted();
    return () => {
      this.listeners.delete(listener);
      this.stopIfIdle();
    };
  }

  /** İnternet geri gelince haber verir; dönen fonksiyon bırakır. */
  onReconnect(listener: () => void) {
    this.reconnectListeners.add(listener);
    this.ensureStarted();
    return () => {
      this.reconnectListeners.delete(listener);
      this.stopIfIdle();
    };
  }

  /** Durumu taze okur ve değiştiyse herkese bildirir (ör. uygulama öne gelince). */
  async recheck() {
    let online: boolean;
    try {
      online = await this.probe.isOnline();
    } catch {
      return this.online;
    }
    this.apply(online);
    return online;
  }

  /** Servislerin işlem öncesi sorusu; cevap ortak durumu da günceller. */
  isOnline() {
    return this.recheck();
  }

  private ensureStarted() {
    if (this.stopNative) return;
    // Olayın taşıdığı değer yerine taze okuma: simülatör ve askı sonrası eski değer gelebilir.
    this.stopNative = this.probe.onChange(() => void this.recheck());
    void this.recheck();
  }

  private stopIfIdle() {
    if (this.listeners.size > 0 || this.reconnectListeners.size > 0) return;
    this.stopNative?.();
    this.stopNative = null;
    this.stopPolling();
  }

  private apply(online: boolean) {
    if (online) this.stopPolling();
    else this.startPolling();
    if (online === this.online) return;
    this.online = online;
    this.listeners.forEach((listener) => listener(online));
    if (online) this.reconnectListeners.forEach((listener) => listener());
  }

  private startPolling() {
    if (this.poll || !this.stopNative) return;
    this.poll = setInterval(() => void this.recheck(), ConnectivityMonitor.OFFLINE_POLL_MS);
  }

  private stopPolling() {
    if (this.poll) clearInterval(this.poll);
    this.poll = null;
  }
}
