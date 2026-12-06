import { makeMedication } from '@/test-utils/fakes';

import { displayNameOf, historicalMedications } from '../archived-medication';

describe('silinmiş ilaçlar (ADR-036)', () => {
  const deletedAt = '2026-11-13T06:00:00.000Z';

  it('silinmiş ilacın adına "(silindi)" eklenir; diğerleri aynen kalır', () => {
    expect(displayNameOf({ name: 'Aspirin', deletedAt })).toBe('Aspirin (silindi)');
    expect(displayNameOf({ name: 'Aspirin' })).toBe('Aspirin');
  });

  it('son plan silinme anında biter; fotoğraf gösterilmez', () => {
    const archived = { ...makeMedication({ photoFile: 'a.jpg', photoPath: 'u/a.jpg' }), deletedAt };
    const [medication] = historicalMedications([], [archived], []);
    expect(medication?.times).toEqual([]);
    expect(medication?.pastPlans.at(-1)).toMatchObject({
      times: ['08:00', '20:00'],
      until: deletedAt,
    });
    expect(medication?.photoFile).toBe('');
    expect(medication?.photoPath).toBe('');
  });

  it('listede hâlâ olan ilaç ve aynı ilacın kayıtları tekrar eklenmez', () => {
    const active = makeMedication();
    const log = {
      id: 'x',
      medicationId: active.id,
      date: '2026-11-12',
      time: '08:00',
      takenAt: deletedAt,
    };
    expect(historicalMedications([active], [{ ...active, deletedAt }], [log])).toEqual([]);
  });

  it('aynı ilacın sahipsiz kayıtları tek yer tutucuda toplanır', () => {
    const log = (time: string) => ({
      id: `eski_2026-11-12_${time}`,
      medicationId: 'eski',
      date: '2026-11-12',
      time,
      takenAt: deletedAt,
    });
    const result = historicalMedications([], [], [log('08:00'), log('20:00')]);
    expect(result.map((item) => item.name)).toEqual(['Silinmiş ilaç']);
  });
});
