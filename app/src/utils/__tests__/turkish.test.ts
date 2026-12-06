import { clockWithDative, genitiveOf } from '../turkish';

describe('genitiveOf: özel adın iyelik eki', () => {
  it.each([
    ['Ayşe', "Ayşe'nin"],
    ['Ali', "Ali'nin"],
    ['Mehmet', "Mehmet'in"],
    ['Ayşe Yılmaz', "Ayşe Yılmaz'ın"],
    ['Oğuz', "Oğuz'un"],
    ['Gül', "Gül'ün"],
    ['Banu', "Banu'nun"],
    ['Örsçelik Özdemir', "Örsçelik Özdemir'in"],
    ['Koç', "Koç'un"],
    ['  ', ''],
  ])('%s → %s', (name, expected) => {
    expect(genitiveOf(name)).toBe(expected);
  });
});

describe('clockWithDative: saatin yönelme eki ("08:30\'a kadar")', () => {
  it.each([
    ['08:30', "08:30'a"],
    ['08:00', "08:00'e"],
    ['09:00', "09:00'a"],
    ['20:00', "20:00'ye"],
    ['12:00', "12:00'ye"],
    ['06:00', "06:00'ya"],
    ['07:00', "07:00'ye"],
    ['10:00', "10:00'a"],
    ['13:40', "13:40'a"],
    ['14:50', "14:50'ye"],
    ['00:00', "00:00'a"],
    ['21:05', "21:05'e"],
  ])('%s → %s', (time, expected) => {
    expect(clockWithDative(time)).toBe(expected);
  });
});
