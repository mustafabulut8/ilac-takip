import type { LabFile, LabFileKind, LabResult } from '@/models/lab-result';

import { escapeHtml } from './html';
import { labMetaOf } from './lab-library';

/**
 * Tahlil paylaşma ve açma kuralları (saf; ADR-041). Paylaşılan PDF'te yalnızca kullanıcının
 * yazdığı başlık, tür, tarih ve yer bulunur; değer okunmaz ve yazılmaz (ADR-028).
 */

/** `file`: dosyanın kendisi; `combined`: fotoğraflar tek PDF; `pages`: sayfa sayfa. */
export type LabShareMode = 'file' | 'combined' | 'pages';

/** Görüntüleyiciye ve paylaşma penceresine giden dosya. */
export type ViewableFile = { uri: string; mimeType: string; title: string; fileName: string };

export function labShareModeOf(lab: LabResult): LabShareMode {
  if (lab.files.length === 1) return 'file';
  return lab.files.every((file) => file.kind === 'image') ? 'combined' : 'pages';
}

export function labMimeTypeOf(kind: LabFileKind) {
  return kind === 'pdf' ? 'application/pdf' : 'image/jpeg';
}

/** Tek sayfalı tahlilde başlık; çok sayfalıda "Hemogram, 2. sayfa". */
export function labViewableOf(lab: LabResult, file: LabFile, uri: string): ViewableFile {
  const index = lab.files.findIndex((item) => item.id === file.id);
  return {
    uri,
    mimeType: labMimeTypeOf(file.kind),
    title: lab.files.length > 1 ? `${lab.title}, ${index + 1}. sayfa` : lab.title,
    fileName: file.fileName,
  };
}

const STYLE = `
  body { font-family: -apple-system, Roboto, sans-serif; color: #111; margin: 32px; }
  h1 { font-size: 24px; margin: 0 0 8px; }
  p { font-size: 14px; margin: 0 0 4px; }
  .page { text-align: center; margin-top: 24px; }
  .page.next { page-break-before: always; }
  img { max-width: 100%; max-height: 720px; }
`;

/** Birden çok fotoğraflı tahlilin tek PDF'i: başta bilgiler, her fotoğraf ayrı sayfada. */
export function labShareHtml(lab: LabResult, images: string[]) {
  const place = lab.place ? `<p>${escapeHtml(lab.place)}</p>` : '';
  const pages = images
    .map(
      (src, index) =>
        `<div class="page${index > 0 ? ' next' : ''}"><img src="${src}" alt="${index + 1}. sayfa"></div>`,
    )
    .join('');
  return `<!doctype html><html><head><meta charset="utf-8"><style>${STYLE}</style></head><body>
<h1>${escapeHtml(lab.title)}</h1>
<p>${escapeHtml(labMetaOf(lab))}</p>${place}
${pages}
</body></html>`;
}
