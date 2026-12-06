import * as Sharing from 'expo-sharing';

import { AppError } from '@/errors';

import { fileNameOfUrl, localFileOf } from './cached-file';
import type { ViewableFile } from './ports';

/** iOS paylaşma penceresi türü (UTI). */
const UTI: Record<string, string> = {
  'application/pdf': 'com.adobe.pdf',
  'image/jpeg': 'public.jpeg',
};

/** Tahlil dosyasını telefonun paylaşma penceresine verir (ADR-041). Adaptör. */
export class FileSharer {
  async shareFile({ uri, mimeType, title, fileName }: ViewableFile): Promise<void> {
    const file = await localFileOf(uri, fileName);
    if (!(await Sharing.isAvailableAsync())) {
      throw new AppError('Paylaşma kullanılamıyor', 'Bu telefonda paylaşma açılamıyor.');
    }
    await Sharing.shareAsync(file.uri, { mimeType, UTI: UTI[mimeType], dialogTitle: title });
  }

  /** Birleşik PDF'e gömülecek fotoğraf (`expo-print` yerel dosyaya her zaman erişemez). */
  async dataUriOf(uri: string): Promise<string> {
    const file = await localFileOf(uri, fileNameOfUrl(uri));
    return `data:image/jpeg;base64,${await file.base64()}`;
  }
}
