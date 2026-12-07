import type { LabResult } from '@/models';

import {
  filterLabs,
  foldForSearch,
  groupByYearMonth,
  labDeleteTitle,
  labMetaOf,
  matchesQuery,
  yearsOf,
} from '../lab-library';

function lab(id: string, takenOn: string, extra: Partial<LabResult> = {}): LabResult {
  return {
    id,
    title: `Tahlil ${id}`,
    kinds: ['kan'],
    takenOn,
    place: '',
    note: '',
    files: [],
    createdBy: null,
    createdAt: `${takenOn}T09:00:00.000Z`,
    updatedAt: `${takenOn}T09:00:00.000Z`,
    ...extra,
  };
}

describe('groupByYearMonth (Finder tarzı gruplama)', () => {
  it('yıl ve ay yeniden eskiye; gruplama tahlil tarihine göre', () => {
    const labs = [
      lab('a', '2025-03-10'),
      lab('b', '2026-12-01'),
      lab('c', '2026-11-20'),
      lab('d', '2026-12-05'),
    ];
    const groups = groupByYearMonth(labs);
    expect(groups.map((group) => group.year)).toEqual([2026, 2025]);
    expect(groups[0]?.months.map((month) => month.label)).toEqual(['Aralık', 'Kasım']);
    expect(groups[0]?.months[0]?.labs.map((item) => item.id)).toEqual(['d', 'b']);
    expect(groups[1]?.months).toEqual([{ month: 2, label: 'Mart', labs: [labs[0]] }]);
  });

  it('aynı gün içinde sonra ekleneni önce gösterir', () => {
    const early = lab('erken', '2026-12-01', { createdAt: '2026-12-01T08:00:00.000Z' });
    const late = lab('gec', '2026-12-01', { createdAt: '2026-12-01T10:00:00.000Z' });
    expect(groupByYearMonth([early, late])[0]?.months[0]?.labs).toEqual([late, early]);
  });

  it('boş listede grup yoktur', () => {
    expect(groupByYearMonth([])).toEqual([]);
  });
});

describe('yearsOf', () => {
  it('yalnızca kaydı olan yıllar, yeniden eskiye, tekrarsız', () => {
    expect(
      yearsOf([lab('a', '2024-01-01'), lab('b', '2026-01-01'), lab('c', '2024-05-05')]),
    ).toEqual([2026, 2024]);
  });
});

describe('foldForSearch ve matchesQuery (Türkçe arama)', () => {
  it('Türkçe büyük/küçük harf kuralına uyar ve aksanı yok sayar', () => {
    expect(foldForSearch('İDRAR')).toBe('idrar');
    expect(foldForSearch('IŞIK')).toBe('isik');
    expect(foldForSearch('Görüntüleme Çğş')).toBe('goruntuleme cgs');
  });

  it('başlıkta arar; boş arama hepsini kabul eder', () => {
    const item = lab('a', '2026-01-01', { title: 'İdrar Tahlili', place: 'Şehir Hastanesi' });
    expect(matchesQuery(item, '')).toBe(true);
    expect(matchesQuery(item, '  ')).toBe(true);
    expect(matchesQuery(item, 'idrar')).toBe(true);
    expect(matchesQuery(item, ' TAHLİL ')).toBe(true);
    expect(matchesQuery(item, 'tahlıl')).toBe(true);
    expect(matchesQuery(item, 'hastane')).toBe(false);
  });

  it('türün Türkçe adında ve notta da, kelime içinde arar', () => {
    const blood = lab('a', '2026-01-01', {
      kinds: ['kan'],
      title: 'Hemogram',
      note: 'Açlık şekeri',
    });
    expect(matchesQuery(blood, 'kan')).toBe(true);
    expect(matchesQuery(blood, 'KAN TAHLİLİ')).toBe(true);
    expect(matchesQuery(blood, 'AÇLIK')).toBe(true);
    expect(matchesQuery(blood, 'şeker')).toBe(true);
    expect(matchesQuery(blood, 'mogr')).toBe(true);
    expect(matchesQuery(blood, 'idrar')).toBe(false);
    const imaging = lab('b', '2026-01-01', { kinds: ['goruntuleme'], title: 'MR' });
    expect(matchesQuery(imaging, 'görüntü')).toBe(true);
  });
});

describe('filterLabs', () => {
  const labs = [
    lab('a', '2026-01-01', { kinds: ['kan'], title: 'Hemogram' }),
    lab('b', '2026-02-01', { kinds: ['kan', 'idrar'], title: 'Tam idrar' }),
    lab('c', '2025-02-01', { kinds: ['kan'], title: 'Kolesterol' }),
  ];

  it('filtre yoksa hepsi', () => {
    expect(filterLabs(labs, { year: null, kind: null, query: '' })).toEqual(labs);
  });

  it('yıl, tür ve arama birlikte uygulanır', () => {
    expect(filterLabs(labs, { year: 2026, kind: null, query: '' }).map((item) => item.id)).toEqual([
      'a',
      'b',
    ]);
    // Birden çok türlü tahlil, türlerinin her birinin süzgecinde çıkar.
    expect(filterLabs(labs, { year: null, kind: 'kan', query: '' }).map((item) => item.id)).toEqual(
      ['a', 'b', 'c'],
    );
    expect(
      filterLabs(labs, { year: null, kind: 'idrar', query: '' }).map((item) => item.id),
    ).toEqual(['b']);
    expect(
      filterLabs(labs, { year: null, kind: null, query: 'idrar tahlili' }).map((item) => item.id),
    ).toEqual(['b']);
    expect(filterLabs(labs, { year: 2026, kind: 'kan', query: 'kol' })).toEqual([]);
    expect(filterLabs(labs, { year: 2025, kind: 'kan', query: 'kol' })).toEqual([labs[2]]);
  });
});

describe('labMetaOf', () => {
  it('türlerin adları ve tarih', () => {
    expect(labMetaOf(lab('a', '2026-11-20', { kinds: ['kan', 'idrar'] }))).toBe(
      'Kan, İdrar · 20 Kasım 2026',
    );
  });
});

describe('labDeleteTitle (aile silerken ekleyenin adı; ADR-041)', () => {
  const people = { selfId: 'aile', patientId: 'fatma', patientName: 'Fatma Bulut' };
  const lab = (createdBy: string | null) => ({ createdBy });

  it('kendi eklediği tahlilde olağan soru', () => {
    expect(labDeleteTitle(lab('aile'), people)).toBe('Tahlil silinsin mi?');
  });

  it('hastanın eklediğinde hastanın adı', () => {
    expect(labDeleteTitle(lab('fatma'), people)).toBe(
      'Bu tahlili Fatma Bulut ekledi. Silinsin mi?',
    );
  });

  it('başka bir aile üyesinin ya da silinmiş hesabın eklediğinde', () => {
    expect(labDeleteTitle(lab('kardes'), people)).toBe(
      'Bu tahlili başka bir aile üyesi ekledi. Silinsin mi?',
    );
    expect(labDeleteTitle(lab(null), people)).toBe(
      'Bu tahlili başka bir aile üyesi ekledi. Silinsin mi?',
    );
  });
});
