import { useSyncExternalStore } from 'react';

import { connectivity } from '@/services';

const subscribe = (onChange: () => void) => connectivity.subscribe(onChange);
const current = () => connectivity.current();

/**
 * Telefon internete bağlı mı? Bütün ekranlar aynı kaynağı (`connectivity`) okur; internet
 * gelince hepsi birlikte güncellenir. Aile ekranları çevrimdışıyken ekleme ve düzenlemeyi kapatır.
 */
export function useOnline() {
  return useSyncExternalStore(subscribe, current);
}
