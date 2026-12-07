import {
  defaultLabTitle,
  LAB_KIND_LABELS,
  LAB_KINDS,
  labKindsLabel,
  MAX_LAB_FILES,
  normalizeLabKinds,
  toggleLabKind,
} from '../lab-result';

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

  it('başlık boşsa türden ve tarihten önerilir; birden çok türde "Tahlil"', () => {
    const day = new Date(2026, 11, 6);
    expect(defaultLabTitle(['kan'], day)).toBe('Kan tahlili – 6 Aralık 2026');
    expect(defaultLabTitle(['idrar'], day)).toBe('İdrar tahlili – 6 Aralık 2026');
    expect(defaultLabTitle(['goruntuleme'], day)).toBe('Görüntüleme – 6 Aralık 2026');
    expect(defaultLabTitle(['diger'], day)).toBe('Tahlil – 6 Aralık 2026');
    expect(defaultLabTitle(['kan', 'idrar'], day)).toBe('Tahlil – 6 Aralık 2026');
  });
});

describe('birden çok tür (7 Aralık)', () => {
  it('türler tekrarsız ve sabit sırada; bilinmeyen atılır', () => {
    expect(normalizeLabKinds(['idrar', 'kan', 'idrar', 'kemik'])).toEqual(['kan', 'idrar']);
    expect(normalizeLabKinds([])).toEqual([]);
  });

  it('düğmeye dokununca tür eklenir ya da çıkar; varsayılan "Diğer" yerini seçilene bırakır', () => {
    expect(toggleLabKind(['diger'], 'kan')).toEqual(['kan']);
    expect(toggleLabKind(['kan'], 'idrar')).toEqual(['kan', 'idrar']);
    expect(toggleLabKind(['kan', 'idrar'], 'kan')).toEqual(['idrar']);
    expect(toggleLabKind(['kan'], 'kan')).toEqual([]);
    expect(toggleLabKind(['kan'], 'diger')).toEqual(['kan', 'diger']);
  });

  it('kartta türlerin adları virgülle', () => {
    expect(labKindsLabel(['kan', 'idrar'])).toBe('Kan, İdrar');
    expect(labKindsLabel(['goruntuleme'])).toBe('Görüntüleme');
  });
});
