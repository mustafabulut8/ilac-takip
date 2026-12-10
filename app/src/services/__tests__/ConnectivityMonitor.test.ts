import { ConnectivityMonitor } from '../ConnectivityMonitor';

/** Telefonun ağ durumu: `online` her okumada sorulur, `emit` yerel olay gönderir. */
type FakeProbe = {
  online: boolean;
  listeners: Set<(online: boolean) => void>;
  isOnline: jest.Mock<Promise<boolean>, []>;
  onChange(listener: (online: boolean) => void): () => void;
  emit(online: boolean): void;
};

function fakeProbe(initial: boolean): FakeProbe {
  const probe: FakeProbe = {
    online: initial,
    listeners: new Set(),
    isOnline: jest.fn(async () => probe.online),
    onChange(listener) {
      probe.listeners.add(listener);
      return () => {
        probe.listeners.delete(listener);
      };
    },
    emit(online) {
      probe.online = online;
      probe.listeners.forEach((listener) => listener(online));
    },
  };
  return probe;
}

const flush = () => new Promise((resolve) => jest.requireActual('timers').setImmediate(resolve));

describe('ConnectivityMonitor', () => {
  // Çevrimdışı okuma zamanlayıcısı açık kalmasın diye hep sahte zamanlayıcı.
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it('tek kaynak: bütün dinleyiciler aynı durumu görür, yerel dinleyici bir kez kurulur', async () => {
    const probe = fakeProbe(true);
    const onChange = jest.spyOn(probe, 'onChange');
    const monitor = new ConnectivityMonitor(probe);
    const first = jest.fn();
    const second = jest.fn();
    monitor.subscribe(first);
    monitor.subscribe(second);
    expect(onChange).toHaveBeenCalledTimes(1);

    probe.emit(false);
    await flush();
    expect(first).toHaveBeenLastCalledWith(false);
    expect(second).toHaveBeenLastCalledWith(false);
    expect(monitor.current()).toBe(false);
  });

  it('internet geri gelince yeniden bağlanma dinleyicilerine haber verir', async () => {
    const probe = fakeProbe(true);
    const monitor = new ConnectivityMonitor(probe);
    const reconnect = jest.fn();
    monitor.onReconnect(reconnect);

    probe.emit(false);
    await flush();
    expect(reconnect).not.toHaveBeenCalled();
    probe.emit(true);
    await flush();
    expect(reconnect).toHaveBeenCalledTimes(1);
  });

  it('uygulama çevrimdışı açıldıysa internet gelince de haber verir', async () => {
    const probe = fakeProbe(false);
    const monitor = new ConnectivityMonitor(probe);
    const reconnect = jest.fn();
    const listener = jest.fn();
    monitor.onReconnect(reconnect);
    monitor.subscribe(listener);
    await flush();
    expect(listener).toHaveBeenLastCalledWith(false);

    probe.emit(true);
    await flush();
    expect(listener).toHaveBeenLastCalledWith(true);
    expect(reconnect).toHaveBeenCalledTimes(1);
  });

  it('yerel olay gelmese de öne gelişte yeniden okuyup ekranları günceller', async () => {
    const probe = fakeProbe(true);
    const monitor = new ConnectivityMonitor(probe);
    const listener = jest.fn();
    const reconnect = jest.fn();
    monitor.subscribe(listener);
    monitor.onReconnect(reconnect);
    probe.emit(false);
    await flush();

    // iOS askıdayken gelen olayı teslim etmez: durum sessizce değişir.
    probe.online = true;
    await monitor.recheck();
    expect(listener).toHaveBeenLastCalledWith(true);
    expect(reconnect).toHaveBeenCalledTimes(1);
  });

  it('çevrimdışıyken aralıklarla yeniden okur; bağlanınca okumayı bırakır', async () => {
    const probe = fakeProbe(true);
    const monitor = new ConnectivityMonitor(probe);
    const listener = jest.fn();
    monitor.subscribe(listener);
    probe.emit(false);
    await flush();

    probe.online = true;
    probe.isOnline.mockClear();
    await jest.advanceTimersByTimeAsync(ConnectivityMonitor.OFFLINE_POLL_MS);
    expect(probe.isOnline).toHaveBeenCalled();
    expect(listener).toHaveBeenLastCalledWith(true);

    probe.isOnline.mockClear();
    await jest.advanceTimersByTimeAsync(ConnectivityMonitor.OFFLINE_POLL_MS * 3);
    expect(probe.isOnline).not.toHaveBeenCalled();
  });

  it('yerel olay "bağlı" dese de durumu taze okumayla doğrular', async () => {
    const probe = fakeProbe(false);
    const monitor = new ConnectivityMonitor(probe);
    const listener = jest.fn();
    monitor.subscribe(listener);
    await flush();
    // Simülatörde olay eski değeri taşıyabilir; taze okuma esas alınır.
    probe.online = true;
    probe.listeners.forEach((item) => item(false));
    await flush();
    expect(listener).toHaveBeenLastCalledWith(true);
  });

  it('isOnline taze okur ve ortak durumu da günceller', async () => {
    const probe = fakeProbe(true);
    const monitor = new ConnectivityMonitor(probe);
    const listener = jest.fn();
    monitor.subscribe(listener);
    probe.online = false;
    expect(await monitor.isOnline()).toBe(false);
    expect(listener).toHaveBeenLastCalledWith(false);
  });

  it('son dinleyici ayrılınca yerel dinleyiciyi ve okumayı bırakır', async () => {
    const probe = fakeProbe(true);
    const monitor = new ConnectivityMonitor(probe);
    const stop = monitor.subscribe(jest.fn());
    probe.emit(false);
    await flush();
    stop();
    expect(probe.listeners.size).toBe(0);
    probe.isOnline.mockClear();
    await jest.advanceTimersByTimeAsync(ConnectivityMonitor.OFFLINE_POLL_MS * 2);
    expect(probe.isOnline).not.toHaveBeenCalled();
  });
});
