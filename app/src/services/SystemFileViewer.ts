import { File } from 'expo-file-system';

import { AppError } from '@/errors';

import { localFileOf } from './cached-file';
import type { FileViewer, ViewableFile } from './ports';

/**
 * Telefonun kendi görüntüleyicisi (8. karar): SDK 58 `File.preview`; iOS'ta QuickLook,
 * Android'de PDF okuyucu uygulaması. Yeni paket gerekmez. Ekranlar yalnızca `FileViewer`
 * arayüzünü bilir; bu yol çalışmazsa yalnızca bu adaptör değişir.
 */
export class SystemFileViewer implements FileViewer {
  async open({ uri, mimeType, title, fileName }: ViewableFile): Promise<void> {
    const file = await localFileOf(uri, fileName);
    if (!(await File.canPreview(file, { mimeType }))) {
      throw new AppError(
        'Önizleme yok',
        'Bu dosyayı açabilecek bir uygulama bulunamadı. "Paylaş" ile başka bir uygulamada açabilirsiniz.',
      );
    }
    await File.preview(file, { title, mimeType });
  }
}
