import * as Network from 'expo-network';

import type { NetworkProbe } from '../ConnectivityMonitor';

type NetworkState = { isConnected?: boolean; isInternetReachable?: boolean };

/** Telefon internete erişebiliyor mu? iOS'ta `isInternetReachable`, `isConnected`'a eşittir. */
function isOnline(state: NetworkState) {
  return state.isConnected === true && state.isInternetReachable !== false;
}

/** expo-network üzerine Adapter. */
export class ExpoNetworkStatus implements NetworkProbe {
  async isOnline() {
    return isOnline(await Network.getNetworkStateAsync());
  }

  /** Her yerel durum değişikliğinde haber verir; ortak durumu `ConnectivityMonitor` tutar. */
  onChange(listener: (online: boolean) => void) {
    const subscription = Network.addNetworkStateListener((state) => listener(isOnline(state)));
    return () => subscription.remove();
  }
}
