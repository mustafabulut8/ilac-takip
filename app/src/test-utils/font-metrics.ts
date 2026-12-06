// Projede Node tipleri yok; kullanılan fonksiyonun tipi burada (notification-sounds testi gibi).
const { readFileSync } = jest.requireActual<{ readFileSync(path: string): Uint8Array }>('fs');

/** TrueType dosyasının büyük-endian okuyucusu. */
class FontReader {
  private readonly view: DataView;
  private readonly bytes: Uint8Array;

  constructor(bytes: Uint8Array) {
    this.bytes = bytes;
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  readUInt16BE(offset: number) {
    return this.view.getUint16(offset);
  }

  readInt16BE(offset: number) {
    return this.view.getInt16(offset);
  }

  readUInt32BE(offset: number) {
    return this.view.getUint32(offset);
  }

  toString(_encoding: 'ascii', start: number, end: number) {
    return String.fromCharCode(...this.bytes.subarray(start, end));
  }
}

/**
 * Yazının gerçek genişliği (pt), TrueType dosyasının `cmap` (biçim 4) ve `hmtx` tablolarından.
 * Yalnızca testte kullanılır: Jest'te yazı çizilmediği için sekme yazısının sığıp sığmadığı
 * fontun kendisinden hesaplanır. Harf aralığı (kerning) yok sayılır; Inter'de genişliği
 * yalnızca daraltır, yani ölçü güvenli taraftadır.
 */
export function textWidth(fontPath: string, text: string, fontSize: number) {
  const font = new FontReader(readFileSync(fontPath));
  const tables = new Map<string, number>();
  for (let index = 0; index < font.readUInt16BE(4); index++) {
    const record = 12 + index * 16;
    tables.set(font.toString('ascii', record, record + 4), font.readUInt32BE(record + 8));
  }
  const table = (name: string) => {
    const offset = tables.get(name);
    if (offset === undefined) throw new Error(`Fontta ${name} tablosu yok`);
    return offset;
  };
  const unitsPerEm = font.readUInt16BE(table('head') + 18);
  const metrics = font.readUInt16BE(table('hhea') + 34);
  const subtable = format4Subtable(font, table('cmap'));

  const advance = (code: number) => {
    const glyph = glyphOf(font, subtable, code);
    if (glyph === 0) throw new Error(`Fontta karakter yok: ${String.fromCodePoint(code)}`);
    return font.readUInt16BE(table('hmtx') + Math.min(glyph, metrics - 1) * 4);
  };
  const units = [...text].reduce((sum, letter) => sum + advance(letter.codePointAt(0) ?? 0), 0);
  return (units / unitsPerEm) * fontSize;
}

function format4Subtable(font: FontReader, cmap: number) {
  for (let index = 0; index < font.readUInt16BE(cmap + 2); index++) {
    const offset = cmap + font.readUInt32BE(cmap + 8 + index * 8);
    if (font.readUInt16BE(offset) === 4) return offset;
  }
  throw new Error('Fontta biçim 4 cmap yok');
}

function glyphOf(font: FontReader, subtable: number, code: number) {
  const segmentsX2 = font.readUInt16BE(subtable + 6);
  const ends = subtable + 14;
  const starts = ends + segmentsX2 + 2;
  const deltas = starts + segmentsX2;
  const ranges = deltas + segmentsX2;
  for (let offset = 0; offset < segmentsX2; offset += 2) {
    if (code > font.readUInt16BE(ends + offset)) continue;
    const start = font.readUInt16BE(starts + offset);
    if (code < start) return 0;
    const delta = font.readInt16BE(deltas + offset);
    const range = font.readUInt16BE(ranges + offset);
    if (range === 0) return (code + delta) & 0xffff;
    const glyph = font.readUInt16BE(ranges + offset + range + (code - start) * 2);
    return glyph === 0 ? 0 : (glyph + delta) & 0xffff;
  }
  return 0;
}
