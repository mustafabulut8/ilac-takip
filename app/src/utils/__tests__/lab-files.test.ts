import type { LabResult } from '@/models';

import {
  LAB_QUOTA_BYTES,
  labFileKindOf,
  labFilePathFor,
  labLimitProblem,
  labThumbPathFor,
  MAX_LAB_FILE_BYTES,
  MAX_LAB_RESULTS,
  isWithinFileLimit,
} from '../lab-files';

const MB = 1024 * 1024;

describe('dosya sınırları (ADR-042)', () => {
  it('dosya başına 10 MB: tam 10 MB geçer, bir bayt fazlası geçmez; boş dosya geçmez', () => {
    expect(MAX_LAB_FILE_BYTES).toBe(10 * MB);
    expect(isWithinFileLimit(10 * MB)).toBe(true);
    expect(isWithinFileLimit(10 * MB + 1)).toBe(false);
    expect(isWithinFileLimit(0)).toBe(false);
  });

  it('kişi başına 100 MB ve 200 tahlil', () => {
    expect(LAB_QUOTA_BYTES).toBe(100 * MB);
    expect(MAX_LAB_RESULTS).toBe(200);
  });
});

describe('labFileKindOf', () => {
  it('her resim türü fotoğraf olur (JPEG’e çevrilir), PDF belgedir; başkası kabul edilmez', () => {
    expect(labFileKindOf('image/jpeg')).toBe('image');
    expect(labFileKindOf('image/heic')).toBe('image');
    expect(labFileKindOf('image/png')).toBe('image');
    expect(labFileKindOf('application/pdf')).toBe('pdf');
    expect(labFileKindOf('text/plain')).toBeNull();
  });

  it('tür bilinmiyorsa dosya adının uzantısına bakar', () => {
    expect(labFileKindOf(null, 'sonuc.PDF')).toBe('pdf');
    expect(labFileKindOf(undefined, 'IMG_0001.HEIC')).toBe('image');
    expect(labFileKindOf(null, 'belge.docx')).toBeNull();
    expect(labFileKindOf(null)).toBeNull();
  });
});

describe('sunucu yolları', () => {
  it('ilk klasör sahip, ikincisi tahlil; küçük resim -k.jpg', () => {
    expect(labFilePathFor('fatma', 'lab1', 'f1', 'image')).toBe('fatma/lab1/f1.jpg');
    expect(labFilePathFor('fatma', 'lab1', 'f2', 'pdf')).toBe('fatma/lab1/f2.pdf');
    expect(labThumbPathFor('fatma', 'lab1', 'f1')).toBe('fatma/lab1/f1-k.jpg');
  });
});

function labWithBytes(id: string, ...sizes: number[]): LabResult {
  return {
    id,
    title: id,
    kinds: ['diger'],
    takenOn: '2026-12-01',
    place: '',
    note: '',
    createdBy: null,
    createdAt: '2026-12-01T09:00:00.000Z',
    updatedAt: '2026-12-01T09:00:00.000Z',
    files: sizes.map((sizeBytes, index) => ({
      id: `${id}-${index}`,
      kind: 'image',
      fileName: '',
      thumbFile: '',
      path: '',
      thumbPath: '',
      sizeBytes,
      displayName: '',
    })),
  };
}

describe('labLimitProblem (kota)', () => {
  it('sınır içindeyse sorun yok', () => {
    expect(
      labLimitProblem([labWithBytes('a', 50 * MB)], { newResult: true, addBytes: 50 * MB }),
    ).toBeNull();
  });

  it('100 MB aşılırsa kota doludur', () => {
    expect(
      labLimitProblem([labWithBytes('a', 60 * MB)], { newResult: false, addBytes: 40 * MB + 1 }),
    ).toBe('quota');
  });

  it('yeni tahlilde 200 sınırı; var olana sayfa eklemek sayıyı artırmaz', () => {
    const many = Array.from({ length: 200 }, (_, index) => labWithBytes(`l${index}`, 1));
    expect(labLimitProblem(many, { newResult: true, addBytes: 1 })).toBe('too_many');
    expect(labLimitProblem(many, { newResult: false, addBytes: 1 })).toBeNull();
  });
});
