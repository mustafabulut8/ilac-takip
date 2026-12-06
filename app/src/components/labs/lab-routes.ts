import type { Href } from 'expo-router';

/**
 * Tahlil ekranları arasındaki yollar. Ekran bileşenleri yolu bilmez; hastanın kendi
 * tahlilleri ve ailenin yakın için açtığı ekranlar aynı bileşenleri farklı yollarla kullanır.
 */
export type LabRoutes = {
  add: Href;
  detail: (id: string) => Href;
  edit: (id: string) => Href;
  page: (id: string, index: number) => Href;
};

export const OWN_LAB_ROUTES: LabRoutes = {
  add: '/tahlil/ekle',
  detail: (id) => ({ pathname: '/tahlil/[id]', params: { id } }),
  edit: (id) => ({ pathname: '/tahlil/[id]/duzenle', params: { id } }),
  page: (id, index) => ({ pathname: '/tahlil/[id]/sayfa', params: { id, i: String(index) } }),
};
