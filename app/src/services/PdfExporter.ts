import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

import { AppError } from '@/errors';

/** A4, 72 PPI (expo-print varsayılanı ABD Letter'dır). */
const A4 = { width: 595, height: 842 };

/**
 * Raporun HTML'ini PDF'e çevirip paylaşma penceresini açar (ADR-035). Adaptör: gerçek
 * dosya ve pencere yalnızca telefonda denenir; testlerde kanca bu nesneyi sahteler.
 */
export class PdfExporter {
  async share(html: string, title: string): Promise<void> {
    const { uri } = await Print.printToFileAsync({ html, ...A4 });
    if (!(await Sharing.isAvailableAsync())) {
      throw new AppError(
        'Paylaşma kullanılamıyor',
        'Bu telefonda paylaşma açılamıyor. Raporu yazdırmak için daha sonra yeniden deneyin.',
      );
    }
    await Sharing.shareAsync(uri, {
      mimeType: 'application/pdf',
      UTI: 'com.adobe.pdf',
      dialogTitle: title,
    });
  }
}
