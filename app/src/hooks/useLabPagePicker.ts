import * as ImagePicker from 'expo-image-picker';

import type { LabSource } from '@/services';

type PagePickerOptions = {
  /** Tahlile daha kaç sayfa eklenebilir (en fazla 10). */
  room: number;
  onPicked: (sources: LabSource[]) => void;
  onError: (message: string) => void;
};

// Küçültme ve sıkıştırma kaydederken yapılır (ADR-042); burada özgün kalite alınır.
const BASE: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };

function picked(result: ImagePicker.ImagePickerResult): LabSource[] {
  if (result.canceled) return [];
  return result.assets.map((asset) => ({ uri: asset.uri, kind: 'image' }));
}

/** Tahlil sayfası ekleme: kamerayla çekme ve galeriden birden çok seçme. */
export function useLabPagePicker({ room, onPicked, onError }: PagePickerOptions) {
  const deliver = (sources: LabSource[]) => {
    if (sources.length > 0) onPicked(sources);
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      onError('Kamera izni verilmedi. Galeriden seçebilir veya Ayarlar’dan izin verebilirsiniz.');
      return;
    }
    deliver(picked(await ImagePicker.launchCameraAsync(BASE)));
  };

  const pickPhotos = async () => {
    deliver(
      picked(
        await ImagePicker.launchImageLibraryAsync({
          ...BASE,
          allowsMultipleSelection: true,
          selectionLimit: room,
          orderedSelection: true,
        }),
      ),
    );
  };

  return { takePhoto, pickPhotos };
}
