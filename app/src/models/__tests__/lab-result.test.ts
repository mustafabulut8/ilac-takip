import { defaultLabTitle, LAB_KIND_LABELS, LAB_KINDS, MAX_LAB_FILES } from '../lab-result';

describe('tahlil modeli (ADR-041)', () => {
  it('dört tür ve Türkçe adları', () => {
    expect(LAB_KINDS).toEqual(['kan', 'idrar', 'goruntuleme', 'diger']);
    expect(LAB_KIND_LABELS).toEqual({
      kan: 'Kan',
      idrar: 'İdrar',
      goruntuleme: 'Görüntüleme',
      diger: 'Diğer',
    });
  });

  it('bir tahlile en fazla 10 dosya', () => {
    expect(MAX_LAB_FILES).toBe(10);
  });

  it('başlık boşsa türden ve tarihten önerilir', () => {
    const day = new Date(2026, 11, 6);
    expect(defaultLabTitle('kan', day)).toBe('Kan tahlili – 6 Aralık 2026');
    expect(defaultLabTitle('idrar', day)).toBe('İdrar tahlili – 6 Aralık 2026');
    expect(defaultLabTitle('goruntuleme', day)).toBe('Görüntüleme – 6 Aralık 2026');
    expect(defaultLabTitle('diger', day)).toBe('Tahlil – 6 Aralık 2026');
  });
});
