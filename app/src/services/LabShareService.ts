import { AppError } from '@/errors';
import type { LabFile, LabResult } from '@/models';
import { labShareHtml, labShareModeOf, labViewableOf, type ViewableFile } from '@/utils/lab-share';

import type { FileViewer } from './ports';

/** Dosyayı paylaşma penceresine veren ve fotoğrafı PDF'e gömülebilir hale getiren adaptör. */
type FileSharing = {
  shareFile(file: ViewableFile): Promise<void>;
  dataUriOf(uri: string): Promise<string>;
};

/** HTML'i PDF'e çevirip paylaşan adaptör (`PdfExporter`, raporla aynı). */
type PdfSharing = { share(html: string, title: string): Promise<void> };

/**
 * Tahlil sayfasını açma ve paylaşma (ADR-041). Adresleri çağıran bulur (hastada telefondaki
 * dosya, ailede imzalı sunucu adresi); servis neyin nasıl açılacağına ve paylaşılacağına karar verir.
 */
export class LabShareService {
  constructor(
    private readonly viewer: FileViewer,
    private readonly files: FileSharing,
    private readonly pdf: PdfSharing,
  ) {}

  async open(lab: LabResult, file: LabFile, uri: string | null): Promise<void> {
    await this.viewer.open(labViewableOf(lab, file, required(uri)));
  }

  async sharePage(lab: LabResult, file: LabFile, uri: string | null): Promise<void> {
    await this.files.shareFile(labViewableOf(lab, file, required(uri)));
  }

  /** `uris` sayfaların sırasıyla adresleridir. */
  async share(lab: LabResult, uris: (string | null)[]): Promise<void> {
    const mode = labShareModeOf(lab);
    if (mode === 'pages') {
      throw new AppError(
        'Tahlil bütün olarak paylaşılamaz',
        'Bu tahlilin sayfalarını tek tek paylaşabilirsiniz.',
      );
    }
    const ready = uris.map(required);
    const [first] = lab.files;
    if (mode === 'file' && first) return this.sharePage(lab, first, ready[0] ?? null);
    const images = await Promise.all(ready.map((uri) => this.files.dataUriOf(uri)));
    await this.pdf.share(labShareHtml(lab, images), lab.title);
  }
}

function required(uri: string | null): string {
  if (!uri) {
    throw new AppError(
      'Tahlil dosyası yok',
      'Dosya açılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.',
    );
  }
  return uri;
}
