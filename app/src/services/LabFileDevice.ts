import { Directory, File, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

import { LAB_PHOTO, LAB_THUMB, resizeFor } from '@/utils/photo';

import type { LabFileStore, StoredLabFile } from './ports';

type Size = { maxSide: number; quality: number };

/**
 * Tahlil dosyaları telefonda `Paths.document/labs/<tahlil>/` altında (ADR-041). Kayıtta
 * tam yol değil dosya adı tutulur; iOS'ta uygulama klasörünün yolu değişebilir. Fotoğraf
 * 2048 piksele küçültülür (JPEG %75) ve 320 piksellik küçük resmi üretilir; PDF olduğu gibi
 * kopyalanır. Dosyanın içeriğine bakılmaz (ADR-028).
 */
export class LabFileDevice implements LabFileStore {
  private readonly directoryName: string;

  constructor(directoryName = 'labs') {
    this.directoryName = directoryName;
  }

  async saveImage(sourceUri: string, labId: string, fileId: string): Promise<StoredLabFile> {
    const directory = this.labDirectory(labId);
    directory.create({ intermediates: true, idempotent: true });
    const original = await ImageManipulator.manipulate(sourceUri).renderAsync();
    const pageUri = await this.render(sourceUri, original, LAB_PHOTO);
    const page = await this.place(pageUri, directory, `${fileId}.jpg`);
    await this.place(
      await this.render(sourceUri, original, LAB_THUMB),
      directory,
      `${fileId}-k.jpg`,
    );
    return { fileName: `${fileId}.jpg`, thumbFile: `${fileId}-k.jpg`, sizeBytes: page.size };
  }

  async savePdf(sourceUri: string, labId: string, fileId: string): Promise<StoredLabFile> {
    const directory = this.labDirectory(labId);
    directory.create({ intermediates: true, idempotent: true });
    const target = new File(directory, `${fileId}.pdf`);
    await new File(sourceUri).copy(target);
    return { fileName: `${fileId}.pdf`, thumbFile: '', sizeBytes: target.size };
  }

  /** Ekranda gösterilecek tam adres. */
  uriOf(labId: string, fileName: string) {
    return new File(this.labDirectory(labId), fileName).uri;
  }

  /** Dosya telefonda mı? Yoksa sunucudan indirilir. */
  has(labId: string, fileName: string) {
    return !!fileName && new File(this.labDirectory(labId), fileName).exists;
  }

  removeFiles(labId: string, fileNames: string[]) {
    for (const name of fileNames) {
      if (!name) continue;
      const file = new File(this.labDirectory(labId), name);
      if (file.exists) file.delete();
    }
  }

  removeLab(labId: string) {
    const directory = this.labDirectory(labId);
    if (directory.exists) directory.delete();
  }

  /** Küçültülmüş JPEG'in geçici adresi; zaten küçükse yalnızca sıkıştırılır. */
  private async render(
    sourceUri: string,
    original: { width: number; height: number; saveAsync: SaveAsync },
    size: Size,
  ) {
    const resize = resizeFor(original, size.maxSide);
    const image = resize
      ? await ImageManipulator.manipulate(sourceUri).resize(resize).renderAsync()
      : original;
    return (await image.saveAsync({ format: SaveFormat.JPEG, compress: size.quality })).uri;
  }

  private async place(uri: string, directory: Directory, name: string) {
    const target = new File(directory, name);
    await new File(uri).move(target);
    return target;
  }

  private labDirectory(labId: string) {
    return new Directory(Paths.document, this.directoryName, labId);
  }
}

type SaveAsync = (options: { format: SaveFormat; compress: number }) => Promise<{ uri: string }>;
