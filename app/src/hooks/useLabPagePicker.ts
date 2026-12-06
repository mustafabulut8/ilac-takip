import { File } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

import { MAX_LAB_FILES } from '@/models';
import type { LabSource } from '@/services';
import { labFileKindOf } from '@/utils/lab-files';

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

/** "Dosya yükle": PDF ve resimler (8. karar: SDK 58 `File.pickFileAsync`, yeni paket yok). */
const DOCUMENT_TYPES = ['application/pdf', 'image/*'];

/** Seçilen dosyalardan desteklenenler; atlanan varsa nedeni. */
function documentsOf(files: File[], room: number) {
  const sources: LabSource[] = [];
  let problem: string | null = null;
  for (const file of files) {
    const kind = labFileKindOf(file.type || null, file.name);
    if (!kind) problem = 'Yalnızca fotoğraf ve PDF eklenebilir.';
    else sources.push({ uri: file.uri, kind, name: file.name });
  }
  if (sources.length > room) problem = `Bir tahlile en fazla ${MAX_LAB_FILES} sayfa eklenebilir.`;
  return { sources: sources.slice(0, room), problem };
}

/** Tahlil sayfası ekleme: kamerayla çekme, galeriden birden çok seçme ve dosya yükleme. */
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

  const pickDocuments = async () => {
    const result = await File.pickFileAsync({ multipleFiles: true, mimeTypes: DOCUMENT_TYPES });
    if (result.canceled) return;
    const { sources, problem } = documentsOf(result.result, room);
    deliver(sources);
    if (problem) onError(problem);
  };

  return { takePhoto, pickPhotos, pickDocuments };
}
