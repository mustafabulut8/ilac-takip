// Arayüz metni yazım kuralı (docs/arayuz-metinleri.md): cümle düzeni, nokta, tırnak, saat, ek.
import { copyProblemsOf } from '@/test-utils/copy-style';

describe('copyProblemsOf', () => {
  describe('cümle düzeni: yalnız ilk harf büyük', () => {
    it.each(['Aile paneli', 'Aydınlatma metni', 'Doktor için rapor', 'Kullanım biçimi'])(
      '"%s" uygundur',
      (text) => expect(copyProblemsOf(text, 'label')).toEqual([]),
    );

    it.each(['Aile Paneli', 'Aydınlatma Metni', 'KVKK Aydınlatma Metni', 'Akşam & Gece'])(
      '"%s" her kelimesi büyük olduğu için uygun değildir',
      (text) => expect(copyProblemsOf(text, 'label')).toContain('title-case'),
    );

    it('cümle sonundan, iki noktadan ve tırnaktan sonra büyük harf uygundur', () => {
      expect(
        copyProblemsOf('Kod 24 saat geçerlidir. Yeni kod: Ayarlar’dan “Ailemi bağla”.', 'sentence'),
      ).toEqual([]);
    });

    it.each([
      'KVKK ve PDF kısaltmaları',
      'Murat ile Mustafa',
      '24 Aralık Perşembe',
      'İlaç Takip ve Aile Bilgilendirme Sistemi',
      '6698 sayılı Kişisel Verilerin Korunması Kanunu',
      'Ayarlar > Bildirimler',
      'Krem / Merhem',
      'Tablet · Günde 2 kez',
      'İlaçlarım ekranında',
    ])('özel ad, kısaltma, ekran adı ve ayraçtan sonraki parça uygundur: "%s"', (text) => {
      expect(copyProblemsOf(text, 'text')).toEqual([]);
    });

    it('yer tutucudan sonra yeni cümle başlayabilir; içindeki kelime yine denetlenir', () => {
      expect(copyProblemsOf('${warning} Bozuk veri yedeklendi.', 'sentence')).toEqual([]);
      expect(
        copyProblemsOf('${body} Sonraki hatırlatmalar için Uygulamayı açın.', 'sentence'),
      ).toEqual(['title-case']);
    });

    it('yer tutucular (${…}) ve kod adları (CamelCase) denetlenmez', () => {
      expect(copyProblemsOf('${name} ile ${Other} AuthProvider içinde', 'text')).toEqual([]);
    });
  });

  describe('tamamı büyük harf', () => {
    it.each(['SAĞLIK VERİSİ VE AİLE', 'HESAP', 'GİZLİLİK'])(
      '"%s" cümle düzeninde değildir (büyük harfli metin zor okunur)',
      (text) => expect(copyProblemsOf(text, 'label')).toContain('all-caps'),
    );

    it.each(['KVKK', 'PDF', 'KVKK aydınlatma metni', 'Rapor (PDF)'])(
      'kısaltma "%s" uygundur',
      (text) => expect(copyProblemsOf(text, 'label')).toEqual([]),
    );
  });

  describe('nokta', () => {
    it('düğme ve başlıkta nokta olmaz', () => {
      expect(copyProblemsOf('Hesap bilgileriniz alınamadı.', 'label')).toEqual(['label-period']);
      expect(copyProblemsOf('Tahlil silinsin mi?', 'label')).toEqual([]);
      expect(copyProblemsOf('Yükleniyor…', 'label')).toEqual([]);
    });

    it('tam cümle noktayla, soru veya ünlemle biter', () => {
      expect(copyProblemsOf('Boş bırakırsanız önerilen başlık kullanılır', 'sentence')).toEqual([
        'sentence-period',
      ]);
      expect(copyProblemsOf('İnternet bağlantınızı kontrol edin.', 'sentence')).toEqual([]);
      expect(copyProblemsOf('Silinsin mi?', 'sentence')).toEqual([]);
    });

    it('yer tutucuyla biten cümleye dokunulmaz (devamı yer tutucudadır)', () => {
      expect(copyProblemsOf('İlaç kaydedildi, ancak ${REMINDER_FAILED}', 'sentence')).toEqual([]);
    });

    it('iki sözcükten kısa ileti cümle sayılmaz', () => {
      expect(copyProblemsOf('Kaydedildi', 'sentence')).toEqual([]);
    });
  });

  describe('tırnak', () => {
    it('Türkçe tırnak “ ” kullanılır', () => {
      expect(copyProblemsOf('Geçmişte “Atlandı” görünür.', 'sentence')).toEqual([]);
    });

    it.each(['Geçmişte "Atlandı" görünür.', "Geçmişte 'Atlandı' görünür."])(
      'düz tırnak uygun değildir: %s',
      (text) => expect(copyProblemsOf(text, 'sentence')).toEqual(['straight-quote']),
    );

    it('JSX içindeki &quot; da düz tırnaktır', () => {
      expect(copyProblemsOf('Ayarlar &gt; &quot;Ailemi bağla&quot; bölümünden', 'text')).toEqual([
        'straight-quote',
      ]);
    });

    it('kesme işareti tırnak sayılmaz', () => {
      expect(copyProblemsOf("Murat'ın ilaçları Ayarlar'dan değişir.", 'sentence')).toEqual([]);
    });

    it('HTML etiketlerinin içindeki tırnaklar denetlenmez (yer tutucu içerse bile)', () => {
      expect(copyProblemsOf('<p class="not">Yok</p>', 'text')).toEqual([]);
      expect(copyProblemsOf(`<div class="a\${i > 0 ? ' b' : ''}">Sayfa</div>`, 'text')).toEqual([]);
    });
  });

  describe('saat', () => {
    it('saat 08:30 biçimindedir', () => {
      expect(copyProblemsOf('Saat 08:30', 'text')).toEqual([]);
    });

    it.each(['Saat 8:30', 'Saat 08.30'])('"%s" uygun değildir', (text) => {
      expect(copyProblemsOf(text, 'text')).toEqual(['time-format']);
    });

    it('sürüm numarası ve ondalık saat sayılmaz', () => {
      expect(copyProblemsOf('Sürüm 1.0.10, 1,6 kata kadar', 'text')).toEqual([]);
    });
  });

  describe('ek', () => {
    it('kişi adına gelen ek kesmeyle ayrılır', () => {
      expect(copyProblemsOf("${name}'ın ilaçları", 'text')).toEqual([]);
      expect(copyProblemsOf('${name}ın ilaçları', 'text')).toEqual(['missing-apostrophe']);
    });

    it('cins ada gelen ek kesmesiz yazılır', () => {
      expect(copyProblemsOf('${label}ni bugün yap', 'text')).toEqual([]);
    });
  });
});
