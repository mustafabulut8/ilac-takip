import type { LabFile, LabResult } from '@/models';

import { labMimeTypeOf, labShareHtml, labShareModeOf, labViewableOf } from '../lab-share';

function file(id: string, kind: LabFile['kind'] = 'image'): LabFile {
  return {
    id,
    kind,
    fileName: `${id}.${kind === 'pdf' ? 'pdf' : 'jpg'}`,
    thumbFile: '',
    path: '',
    thumbPath: '',
    sizeBytes: 1,
    displayName: kind === 'pdf' ? 'Sonuç.pdf' : '',
  };
}

function lab(files: LabFile[], extra: Partial<LabResult> = {}): LabResult {
  return {
    id: 'a',
    title: 'Hemogram',
    kinds: ['kan'],
    takenOn: '2026-11-20',
    place: '',
    note: '',
    files,
    createdBy: null,
    createdAt: '2026-11-20T09:00:00.000Z',
    updatedAt: '2026-11-20T09:00:00.000Z',
    ...extra,
  };
}

describe('labShareModeOf (ADR-041 paylaşma)', () => {
  it('tek dosya kendisi; birden çok fotoğraf tek PDF; PDF karışıksa sayfa sayfa', () => {
    expect(labShareModeOf(lab([file('p1')]))).toBe('file');
    expect(labShareModeOf(lab([file('d1', 'pdf')]))).toBe('file');
    expect(labShareModeOf(lab([file('p1'), file('p2')]))).toBe('combined');
    expect(labShareModeOf(lab([file('p1'), file('d1', 'pdf')]))).toBe('pages');
  });
});

describe('labMimeTypeOf', () => {
  it('fotoğraf JPEG, belge PDF', () => {
    expect(labMimeTypeOf('image')).toBe('image/jpeg');
    expect(labMimeTypeOf('pdf')).toBe('application/pdf');
  });
});

describe('labViewableOf', () => {
  it('görüntüleyiciye ve paylaşmaya giden dosya: adres, tür, başlık ve dosya adı', () => {
    const item = lab([file('p1'), file('d1', 'pdf')]);
    expect(labViewableOf(item, item.files[1]!, 'file:///d1.pdf')).toEqual({
      uri: 'file:///d1.pdf',
      mimeType: 'application/pdf',
      title: 'Hemogram, 2. sayfa',
      fileName: 'd1.pdf',
    });
    const single = lab([file('p1')]);
    expect(labViewableOf(single, single.files[0]!, 'u').title).toBe('Hemogram');
  });
});

describe('labShareHtml (birleşik PDF)', () => {
  it('başta başlık, tür, tarih ve yer; her fotoğraf ayrı sayfada; değer yazmaz', () => {
    const html = labShareHtml(lab([file('p1'), file('p2')], { place: 'Şehir Hastanesi' }), [
      'data:image/jpeg;base64,AAA',
      'data:image/jpeg;base64,BBB',
    ]);
    expect(html).toContain('<h1>Hemogram</h1>');
    expect(html).toContain('Kan · 20 Kasım 2026');
    expect(html).toContain('Şehir Hastanesi');
    expect(html).toContain('<img src="data:image/jpeg;base64,AAA"');
    expect(html).toContain('<img src="data:image/jpeg;base64,BBB"');
    expect(html.match(/page-break-before/g)).toHaveLength(1);
    expect(html).not.toContain('undefined');
  });

  it('başlık ve yer HTML olarak yorumlanmaz', () => {
    const html = labShareHtml(lab([file('p1')], { title: '<script>x</script>', place: 'A & B' }), [
      'data:image/jpeg;base64,AAA',
    ]);
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).toContain('A &amp; B');
  });
});
