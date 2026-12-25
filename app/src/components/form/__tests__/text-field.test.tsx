import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { maxFontScaleOf } from '@/constants/layout';
import { FontSize } from '@/constants/theme';

import { PasswordField } from '../password-field';
import { TextField } from '../text-field';

const mockFont = { scale: 1 };
jest.mock('@/hooks/useFontScale', () => ({ useFontScale: () => mockFont.scale }));

function fontSizeOf(label: string) {
  const input = screen.getByLabelText(label);
  return {
    size: StyleSheet.flatten(input.props.style).fontSize,
    scaling: input.props.allowFontScaling,
  };
}

// Yazı kutusu da AppText gibi en çok 1,6 kat büyür (ADR-046, "Yazı boyutu" penceresi).
// iOS'ta TextInput'un maxFontSizeMultiplier'i her kutuda uygulanmıyor: en büyük yazı boyunda
// "Şifreniz", "Örn. Mustafa", yazılan ad ve tarih sınırsız büyüyor, tarih "2..." diye kesiliyordu.
// Bu yüzden sistem ölçeklemesi kapalı, boy burada hesaplanır.
describe('TextField yazı büyümesi', () => {
  beforeEach(() => {
    mockFont.scale = 1;
  });

  it('en büyük yazı boyunda gövde kutusu en çok 1,6 kat büyür', async () => {
    mockFont.scale = 3.1;
    await render(
      <TextField label="Adınız" placeholder="Örn. Mustafa" value="" onChangeText={jest.fn()} />,
    );
    expect(fontSizeOf('Adınız')).toEqual({
      size: FontSize.body * maxFontScaleOf('body'),
      scaling: false,
    });
  });

  it('yazı boyu sınırın altındaysa telefonun ayarı kadar büyür', async () => {
    mockFont.scale = 1.2;
    await render(
      <TextField label="Adınız" placeholder="Örn. Mustafa" value="" onChangeText={jest.fn()} />,
    );
    expect(fontSizeOf('Adınız').size).toBeCloseTo(FontSize.body * 1.2);
  });

  it('büyük kutu başlık yazısıyla aynı sınırda kalır', async () => {
    mockFont.scale = 3.1;
    await render(
      <TextField label="Tarih" placeholder="07.12.2026" value="" onChangeText={jest.fn()} large />,
    );
    expect(fontSizeOf('Tarih').size).toBe(FontSize.title * maxFontScaleOf('title'));
  });

  it('şifre kutusu da aynı sınırdadır', async () => {
    mockFont.scale = 3.1;
    await render(<PasswordField value="" onChangeText={jest.fn()} placeholder="Şifreniz" />);
    expect(fontSizeOf('Şifre')).toEqual({
      size: FontSize.body * maxFontScaleOf('body'),
      scaling: false,
    });
  });
});
