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
  kinds: ['kan'],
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

  it('türler tekrarsız ve sabit sırada okunur; bilinmeyen tür atılır, hiç kalmazsa Diğer', () => {
    expect(parseLabResultRecord({ ...record, kinds: ['idrar', 'kan', 'kan'] })?.kinds).toEqual([
      'kan',
      'idrar',
    ]);
    expect(parseLabResultRecord({ ...record, kinds: ['kemik'] })?.kinds).toEqual(['diger']);
  });

  it('tek türlü eski kayıt (kind alanı) kinds olarak okunur', () => {
    const { kinds: _kinds, ...rest } = record;
    expect(parseLabResultRecord({ ...rest, kind: 'idrar' })?.kinds).toEqual(['idrar']);
    expect(parseLabResultRecord({ ...rest, kind: 'bozuk' })?.kinds).toEqual(['diger']);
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
      kinds: 'bilinmeyen',
      takenOn: 'dün',
      place: 3,
      note: null,
      createdBy: 7,
      updatedAt: 'bozuk',
    });
    expect(parsed).toMatchObject({
      title: 'Tahlil',
      kinds: ['diger'],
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
