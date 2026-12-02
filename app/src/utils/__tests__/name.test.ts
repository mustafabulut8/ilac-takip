import { formatPersonName } from '../name';

describe('formatPersonName', () => {
  it.each([
    ['eylem', 'Eylem'],
    ['ayşe nur', 'Ayşe Nur'],
    ['ilker', 'İlker'],
    ['ılgın', 'Ilgın'],
    ['şule çağla öztürk', 'Şule Çağla Öztürk'],
    ['ümit ğ', 'Ümit Ğ'],
  ])('Türkçe kurallarla baş harfleri büyütür: %s → %s', (raw, expected) => {
    expect(formatPersonName(raw)).toBe(expected);
  });

  it('baştaki, sondaki ve aradaki fazla boşlukları atar', () => {
    expect(formatPersonName('  ayşe   nur  ')).toBe('Ayşe Nur');
    expect(formatPersonName('\tfatma\nbulut ')).toBe('Fatma Bulut');
  });

  it('zaten büyük yazılmış adı bozmaz', () => {
    expect(formatPersonName('Ayşe Nur')).toBe('Ayşe Nur');
    expect(formatPersonName('İlker')).toBe('İlker');
    expect(formatPersonName('AYŞE')).toBe('AYŞE');
  });

  it('boş veya yalnızca boşluk olan ad boş metin olur', () => {
    expect(formatPersonName('')).toBe('');
    expect(formatPersonName('   ')).toBe('');
  });
});
