import { useEffect } from 'react';
import { AppState } from 'react-native';

import { connectivity, syncService } from '@/services';

/**
 * Eşitlemeyi tetikler: uygulama öne gelince ve internet geri gelince. Öne gelişte bağlantı
 * yeniden okunur (iOS askıdayken ağ olayını teslim etmeyebilir). Geri gelişte `requestRun`
 * kullanılır: çevrimdışıyken başlamış eşitleme sürüyorsa ona katılmaz, bitince yeniden
 * çalışır. Açılışta ve sunucudaki değişiklikte rıza sağlayıcısı çalıştırır.
 */
export function useCloudSync() {
  useEffect(() => {
    const appState = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      void connectivity.recheck();
      void syncService.run();
    });
    const stopListening = connectivity.onReconnect(() => syncService.requestRun());
    return () => {
      appState.remove();
      stopListening();
    };
  }, []);
}
