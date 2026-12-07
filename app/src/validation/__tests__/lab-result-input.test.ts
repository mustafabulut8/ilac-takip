import type { LabResultDraft } from '@/models';

import { validateDateInput, validateLabDraft, validateLabFileCount } from '../lab-result-input';

const today = new Date(2026, 11, 6, 15, 0);

function draft(extra: Partial<LabResultDraft> = {}): LabResultDraft {
  return {
    title: 'Hemogram',
    kinds: ['kan'],
    takenOn: '2026-12-06',
    place: '',
    note: '',
    ...extra,
  };
}

describe('validateLabDraft', () => {
  it('geçerli taslakta hata yok; bugün geçerli', () => {
    expect(validateLabDraft(draft(), today)).toEqual({});
  });

  it('en az bir tür seçilmeli', () => {
    expect(validateLabDraft(draft({ kinds: [] }), today)).toEqual({
      kinds: 'Lütfen en az bir tür seçin.',
    });
    expect(validateLabDraft(draft({ kinds: ['kan', 'idrar'] }), today)).toEqual({});
  });

  it('başlık zorunlu ve en fazla 80 karakter', () => {
    expect(validateLabDraft(draft({ title: '   ' }), today)).toEqual({
      title: 'Lütfen bir başlık yazın.',
    });
    expect(validateLabDraft(draft({ title: 'a'.repeat(80) }), today)).toEqual({});
    expect(validateLabDraft(draft({ title: 'a'.repeat(81) }), today)).toEqual({
      title: 'Başlık en fazla 80 karakter olabilir.',
    });
  });

  it('tarih zorunlu, geçerli gün olmalı ve gelecekte olamaz', () => {
    expect(validateLabDraft(draft({ takenOn: '' }), today).takenOn).toBe(
      'Lütfen tahlilin tarihini seçin.',
    );
    expect(validateLabDraft(draft({ takenOn: '2026-02-30' }), today).takenOn).toBe(
      'Lütfen tahlilin tarihini seçin.',
    );
    expect(validateLabDraft(draft({ takenOn: '2026-12-07' }), today).takenOn).toBe(
      'Tahlil tarihi bugünden sonra olamaz.',
    );
  });

  it('türler bilinen dört türden olmalı', () => {
    expect(validateLabDraft(draft({ kinds: ['kan', 'deger' as never] }), today).kinds).toBe(
      'Lütfen tahlilin türünü seçin.',
    );
  });

  it('yer en fazla 80, not en fazla 500 karakter', () => {
    expect(
      validateLabDraft(draft({ place: 'a'.repeat(81), note: 'a'.repeat(501) }), today),
    ).toEqual({
      place: 'Yer en fazla 80 karakter olabilir.',
      note: 'Not en fazla 500 karakter olabilir.',
    });
    expect(
      validateLabDraft(draft({ place: 'a'.repeat(80), note: 'a'.repeat(500) }), today),
    ).toEqual({});
  });
});

describe('validateLabFileCount', () => {
  it('en az 1, en fazla 10 dosya', () => {
    expect(validateLabFileCount(0)).toBe('Lütfen en az bir sayfa ekleyin.');
    expect(validateLabFileCount(1)).toBeUndefined();
    expect(validateLabFileCount(10)).toBeUndefined();
    expect(validateLabFileCount(11)).toBe('Bir tahlile en fazla 10 sayfa eklenebilir.');
  });
});

describe('validateDateInput (yazılan tahlil tarihi)', () => {
  it('geçerli geçmiş tarih ve bugün kabul edilir', () => {
    expect(validateDateInput('06.12.2026', today)).toBeUndefined();
    expect(validateDateInput('01.01.2020', today)).toBeUndefined();
  });

  it('eksik, takvimde olmayan, çok eski ve gelecekteki tarih için anlaşılır uyarı', () => {
    expect(validateDateInput('', today)).toBe(
      'Tarihi gün, ay ve yıl olarak yazın. Örneğin: 07.12.2026',
    );
    expect(validateDateInput('07.12', today)).toBe(
      'Tarihi gün, ay ve yıl olarak yazın. Örneğin: 07.12.2026',
    );
    expect(validateDateInput('31.02.2026', today)).toBe(
      'Bu tarih takvimde yok. Gün ve ayı kontrol edin.',
    );
    expect(validateDateInput('01.01.1899', today)).toBe('Yıl 1900 ya da sonrası olmalı.');
    expect(validateDateInput('07.12.2026', today)).toBe('Tahlil tarihi bugünden sonra olamaz.');
  });
});
