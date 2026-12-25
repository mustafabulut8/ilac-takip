import { render, screen } from '@testing-library/react-native';

import { maxFontScaleOf } from '@/constants/layout';

import { PasswordField } from '../password-field';
import { TextField } from '../text-field';

// Yazı kutusu da AppText gibi en çok 1,6 kat büyür (ADR-046, "Yazı boyutu" penceresi). Sınır
// yokken en büyük yazı boyunda "Şifreniz" ve "Örn. Mustafa" yanındaki alanlardan iri çiziliyordu.
describe('TextField yazı büyümesi', () => {
  it('gövde boyundaki kutu gövde yazısıyla aynı sınırda büyür', async () => {
    await render(
      <TextField label="Adınız" placeholder="Örn. Mustafa" value="" onChangeText={jest.fn()} />,
    );
    expect(screen.getByLabelText('Adınız').props.maxFontSizeMultiplier).toBe(
      maxFontScaleOf('body'),
    );
  });

  it('büyük kutu başlık yazısıyla aynı sınırda büyür', async () => {
    await render(
      <TextField label="Tarih" placeholder="07.12.2026" value="" onChangeText={jest.fn()} large />,
    );
    expect(screen.getByLabelText('Tarih').props.maxFontSizeMultiplier).toBe(
      maxFontScaleOf('title'),
    );
  });

  it('şifre kutusu da aynı sınırdadır', async () => {
    await render(<PasswordField value="" onChangeText={jest.fn()} placeholder="Şifreniz" />);
    expect(screen.getByLabelText('Şifre').props.maxFontSizeMultiplier).toBe(maxFontScaleOf('body'));
  });
});
