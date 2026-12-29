import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import WelcomeScreen from '@/app/hos-geldiniz';
import { FontSize, MinTouchSize } from '@/constants/theme';

let mockScale = 1;
jest.mock('@/hooks/useFontScale', () => ({ useFontScale: () => mockScale }));
jest.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ accountDeleted: false }) }));
jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

type Node = {
  props: { style?: unknown; testID?: string; contentContainerStyle?: unknown };
  parent: Node | null;
};
const flat = (node: Node) => StyleSheet.flatten(node.props.style as never) ?? {};

/** Logo ile başlığı birlikte saran en yakın kap. */
function brandOf() {
  let node = screen.getByRole('header', { name: 'İlaç Takip' }) as unknown as Node | null;
  while (node && !node.props.testID) node = node.parent;
  if (!node) throw new Error('marka kabı yok');
  return node;
}

/** Ekranın kaydırma alanının içerik stili. */
function scrollContentStyle() {
  let node: Node | null = brandOf();
  while (node && !node.props.contentContainerStyle) node = node.parent;
  if (!node) throw new Error('kaydırma alanı yok');
  return StyleSheet.flatten(node.props.contentContainerStyle as never) as Record<string, unknown>;
}

// Hoş geldiniz ekranı normal yazıda tek ekrana sığmıyordu: "Giriş yap" kaydırmadan
// görünmüyordu. Logo küçülüp başlığın yanına geçer; yazı boyları ve dokunma alanları aynı kalır.
describe('Hoş geldiniz: tek ekrana sığar', () => {
  beforeEach(() => {
    mockScale = 1;
  });

  it('normal yazıda logo küçük ve başlıkla yan yana', async () => {
    await render(<WelcomeScreen />);
    const brand = brandOf();
    expect(brand.props.testID).toBe('welcome-brand');
    expect(flat(brand).flexDirection).toBe('row');
    const logo = screen.getByTestId('welcome-logo');
    expect(flat(logo as unknown as Node).width).toBeLessThanOrEqual(56);
  });

  it('en büyük yazıda logo ve başlık alt alta (başlık bölünmez)', async () => {
    mockScale = 3.1;
    await render(<WelcomeScreen />);
    expect(flat(brandOf()).flexDirection ?? 'column').toBe('column');
  });

  it('kısa ekranda (iPhone SE) tanıtım cümlesi gizlenir, başlık kalır', async () => {
    const dimensions = jest.spyOn(require('react-native'), 'useWindowDimensions');
    dimensions.mockReturnValue({ width: 375, height: 667, scale: 2, fontScale: 1 });
    await render(<WelcomeScreen />);
    expect(screen.getByRole('header', { name: 'İlaç Takip' })).toBeTruthy();
    expect(screen.queryByText('İlaçlarınızı zamanında almanıza yardımcı olur.')).toBeNull();
    dimensions.mockRestore();
  });

  it('yazı boyları ve dokunma alanları küçülmez', async () => {
    await render(<WelcomeScreen />);
    const subtitle = screen.getByText('İlaçlarınızı zamanında almanıza yardımcı olur.');
    expect(flat(subtitle as unknown as Node).fontSize).toBeGreaterThanOrEqual(FontSize.body);
    for (const name of [/^Sade kullanım/, 'Devam', 'Giriş yap']) {
      const target = screen.getAllByRole(
        name === 'Devam' || name === 'Giriş yap' ? 'button' : 'radio',
        { name },
      )[0] as unknown as Node;
      expect(flat(target).minHeight).toBeGreaterThanOrEqual(MinTouchSize);
    }
  });
});

// İçerik üstte toplanıyor, "Giriş yap" düğmesinin altı boş kalıyordu.
describe('Hoş geldiniz: içerik dikeyde ortalanır', () => {
  // flexGrow: içerik kısaysa ekranı doldurur, uzunsa kendi boyunda kalır ve kayar.
  // flex ya da sabit yükseklik verilirse taşan içerik kırpılır, kaydırma bozulur.
  it.each([1, 3.1])('yazı ölçeği %s: ortada durur, uzun içerik kayar', async (scale) => {
    mockScale = scale;
    await render(<WelcomeScreen />);
    const content = scrollContentStyle();
    expect(content).toMatchObject({ flexGrow: 1, justifyContent: 'center' });
    for (const key of ['flex', 'height', 'maxHeight']) expect(content).not.toHaveProperty(key);
  });
});
