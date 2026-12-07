import { makeLab, makeLabFile } from '@/test-utils/lab-fakes';

import { parseLabRow, toLabRow } from '../lab-rows';

const file = makeLabFile('f1', {
  fileName: 'f1.jpg',
  thumbFile: 'f1-k.jpg',
  path: 'sahip/a/f1.jpg',
  thumbPath: 'sahip/a/f1-k.jpg',
  sizeBytes: 1234,
  displayName: 'Sonuç',
});
const lab = makeLab('a', {
  title: 'Hemogram',
  kinds: ['kan', 'idrar'],
  takenOn: '2026-11-20',
  place: 'Şehir',
  note: 'Not',
  files: [file],
  createdBy: 'aile',
  createdAt: '2026-11-20T09:00:00.000Z',
  updatedAt: '2026-11-21T09:00:00.000Z',
});

describe('toLabRow (ADR-041)', () => {
  it('telefondaki dosya adları sunucuya gitmez; yalnızca yol, tür, boyut ve görünen ad', () => {
    expect(toLabRow(lab, 'sahip')).toEqual({
      id: 'a',
      owner_id: 'sahip',
      title: 'Hemogram',
      kinds: ['kan', 'idrar'],
      taken_on: '2026-11-20',
      place: 'Şehir',
      note: 'Not',
      files: [
        {
          id: 'f1',
          kind: 'image',
          path: 'sahip/a/f1.jpg',
          thumb_path: 'sahip/a/f1-k.jpg',
          size_bytes: 1234,
          display_name: 'Sonuç',
        },
      ],
      created_at: '2026-11-20T09:00:00.000Z',
      updated_at: '2026-11-21T09:00:00.000Z',
      deleted_at: null,
    });
  });

  it('PDF’in küçük resmi yoktur', () => {
    const pdf = makeLabFile('d1', { kind: 'pdf', path: 's/a/d1.pdf', thumbPath: '' });
    expect(toLabRow({ ...lab, files: [pdf] }, 's').files[0]).toMatchObject({ thumb_path: null });
  });
});

describe('parseLabRow', () => {
  const row = {
    ...toLabRow(lab, 'sahip'),
    created_by: 'aile',
    server_updated_at: '2026-11-21T09:00:01.000Z',
  };

  it('satırı tahlile çevirir; telefondaki dosya adları boştur', () => {
    expect(parseLabRow(row)).toEqual({ ...lab, files: [{ ...file, fileName: '', thumbFile: '' }] });
  });

  it('bilinmeyen alan (ör. değer) alınmaz; bozuk satır null', () => {
    expect(parseLabRow({ ...row, value: '13.2 g/dL' })).not.toHaveProperty('value');
    expect(parseLabRow({ id: 'x' })).toBeNull();
    expect(parseLabRow(null)).toBeNull();
  });
});
