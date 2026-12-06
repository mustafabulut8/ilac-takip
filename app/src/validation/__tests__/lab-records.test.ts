import { parseLabResultRecord } from '../lab-records';

const file = {
  id: 'f1',
  kind: 'image',
  fileName: 'f1.jpg',
  thumbFile: 'f1-k.jpg',
  path: '',
  thumbPath: '',
  sizeBytes: 500_000,
  displayName: '',
};

const record = {
  id: 'lab1',
  title: 'Hemogram',
  kind: 'kan',
  takenOn: '2026-12-01',
  place: 'Şehir Hastanesi',
  note: '',
  files: [file],
  createdBy: null,
  createdAt: '2026-12-01T09:00:00.000Z',
  updatedAt: '2026-12-01T09:00:00.000Z',
};

describe('parseLabResultRecord (telefondaki tahlil kaydı)', () => {
  it('geçerli kaydı aynen okur', () => {
    expect(parseLabResultRecord(record)).toEqual(record);
  });

  it('kimliği olmayan veya hiç kullanılabilir dosyası olmayan kayıt atlanır', () => {
    expect(parseLabResultRecord(null)).toBeNull();
    expect(parseLabResultRecord({ ...record, id: '' })).toBeNull();
    expect(parseLabResultRecord({ ...record, files: [] })).toBeNull();
    expect(parseLabResultRecord({ ...record, files: [{ ...file, id: 5 }] })).toBeNull();
  });

  it('bozuk alanlar güvenli varsayılana düşer', () => {
    const parsed = parseLabResultRecord({
      ...record,
      title: '',
      kind: 'bilinmeyen',
      takenOn: 'dün',
      place: 3,
      note: null,
      createdBy: 7,
      updatedAt: 'bozuk',
    });
    expect(parsed).toMatchObject({
      title: 'Tahlil',
      kind: 'diger',
      takenOn: '2026-12-01',
      place: '',
      note: '',
      createdBy: null,
      updatedAt: record.createdAt,
    });
  });

  it('bozuk dosya atlanır, diğerleri kalır; dosya alanları varsayılana düşer', () => {
    const parsed = parseLabResultRecord({
      ...record,
      files: [{ id: 'x', kind: 'ses' }, { id: 'f2', kind: 'pdf', sizeBytes: -4 }, file],
    });
    expect(parsed?.files).toEqual([
      {
        id: 'f2',
        kind: 'pdf',
        fileName: '',
        thumbFile: '',
        path: '',
        thumbPath: '',
        sizeBytes: 0,
        displayName: '',
      },
      file,
    ]);
  });

  it('ADR-028: bilinmeyen alanlar (ör. değer) saklanmaz', () => {
    const parsed = parseLabResultRecord({ ...record, value: '13,2 g/dL', ai: 'yüksek' });
    expect(parsed).not.toHaveProperty('value');
    expect(parsed).not.toHaveProperty('ai');
  });
});
