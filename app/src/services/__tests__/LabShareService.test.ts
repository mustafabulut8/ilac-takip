import { AppError } from '@/errors';
import { makeLab, makeLabFile } from '@/test-utils/lab-fakes';

import { LabShareService } from '../LabShareService';
import type { FileViewer, ViewableFile } from '../ports';

class FakeViewer implements FileViewer {
  opened: ViewableFile[] = [];
  async open(file: ViewableFile) {
    this.opened.push(file);
  }
}

function setup() {
  const viewer = new FakeViewer();
  const files = {
    shareFile: jest.fn().mockResolvedValue(undefined),
    dataUriOf: jest.fn(async (uri: string) => `data:${uri}`),
  };
  const pdf = { share: jest.fn().mockResolvedValue(undefined) };
  return { viewer, files, pdf, service: new LabShareService(viewer, files, pdf) };
}

const pdfFile = makeLabFile('d1', { kind: 'pdf', fileName: 'd1.pdf', displayName: 'Sonuç.pdf' });

describe('LabShareService', () => {
  it('sayfayı telefonun görüntüleyicisinde açar', async () => {
    const { service, viewer } = setup();
    const lab = makeLab('a', { title: 'Hemogram', files: [pdfFile] });
    await service.open(lab, pdfFile, 'file:///d1.pdf');
    expect(viewer.opened).toEqual([
      { uri: 'file:///d1.pdf', mimeType: 'application/pdf', title: 'Hemogram', fileName: 'd1.pdf' },
    ]);
  });

  it('adres yoksa (indirilemedi) internet mesajı verir', async () => {
    const { service } = setup();
    const lab = makeLab('a', { files: [pdfFile] });
    await expect(service.open(lab, pdfFile, null)).rejects.toThrow(AppError);
    await expect(service.open(lab, pdfFile, null)).rejects.toMatchObject({
      userMessage: 'Dosya açılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.',
    });
  });

  it('tek dosyalı tahlilde dosyanın kendisi paylaşılır', async () => {
    const { service, files, pdf } = setup();
    const lab = makeLab('a', { title: 'Hemogram', files: [pdfFile] });
    await service.share(lab, ['file:///d1.pdf']);
    expect(files.shareFile).toHaveBeenCalledWith(
      expect.objectContaining({ uri: 'file:///d1.pdf', mimeType: 'application/pdf' }),
    );
    expect(pdf.share).not.toHaveBeenCalled();
  });

  it('birden çok fotoğraf tek PDF olarak paylaşılır', async () => {
    const { service, files, pdf } = setup();
    const lab = makeLab('a', { title: 'Hemogram', files: [makeLabFile('p1'), makeLabFile('p2')] });
    await service.share(lab, ['u1', 'u2']);
    expect(files.dataUriOf).toHaveBeenCalledTimes(2);
    expect(pdf.share).toHaveBeenCalledWith(expect.stringContaining('src="data:u2"'), 'Hemogram');
    expect(files.shareFile).not.toHaveBeenCalled();
  });

  it('bir sayfanın adresi yoksa paylaşmaz ve internet mesajı verir', async () => {
    const { service, pdf } = setup();
    const lab = makeLab('a', { files: [makeLabFile('p1'), makeLabFile('p2')] });
    await expect(service.share(lab, ['u1', null])).rejects.toMatchObject({
      userMessage: 'Dosya açılamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.',
    });
    expect(pdf.share).not.toHaveBeenCalled();
  });

  it('PDF karışık tahlil bütün olarak paylaşılamaz; sayfa sayfa paylaşılır', async () => {
    const { service, files } = setup();
    const lab = makeLab('a', { title: 'Hemogram', files: [makeLabFile('p1'), pdfFile] });
    await expect(service.share(lab, ['u1', 'u2'])).rejects.toMatchObject({
      userMessage: 'Bu tahlilin sayfalarını tek tek paylaşabilirsiniz.',
    });
    await service.sharePage(lab, pdfFile, 'u2');
    expect(files.shareFile).toHaveBeenCalledWith(
      expect.objectContaining({ uri: 'u2', title: 'Hemogram, 2. sayfa' }),
    );
  });
});
