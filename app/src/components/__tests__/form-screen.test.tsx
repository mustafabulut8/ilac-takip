import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { AppText } from '../app-text';
import { FormScreen } from '../form-screen';
import { ScreenHeader } from '../screen-header';

const mockHistory = { canGoBack: true };
jest.mock('expo-router', () => ({
  router: { back: jest.fn(), replace: jest.fn(), canGoBack: () => mockHistory.canGoBack },
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

/** Öğeyi içeren en yakın yatay dizilimli (row) görünüm. */
function rowOf(element: ReturnType<typeof screen.getByRole>) {
  let node = element.parent;
  while (node && StyleSheet.flatten(node.props.style)?.flexDirection !== 'row') node = node.parent;
  return node;
}

function renderForm(props: Partial<Parameters<typeof FormScreen>[0]> = {}) {
  return render(
    <FormScreen title="Profil" subtitle="Adınız selamlamada görünür." {...props}>
      <AppText>İçerik</AppText>
    </FormScreen>,
  );
}

// Form ekranları da ScreenHeader gibi: geri düğmesi başlıkla aynı satırda (önce tek başına
// başlığın üstündeydi). Geri düğmesi geçmiş olmasa da görünür; o zaman "fallback"e döner.
// Kayıt ekranında düğme hiç çıkmıyordu: router.canGoBack() çizim sırasında eski değer veriyordu.
describe('FormScreen başlığı', () => {
  beforeEach(() => {
    mockHistory.canGoBack = true;
    const { router } = jest.requireMock('expo-router');
    router.back.mockClear();
    router.replace.mockClear();
  });

  it('geri düğmesi ve başlık aynı satırdadır', async () => {
    await renderForm();
    const back = rowOf(screen.getByRole('button', { name: 'Geri' }));
    const title = rowOf(screen.getByRole('header', { name: 'Profil' }));
    expect(back).not.toBeNull();
    expect(back).toBe(title);
  });

  it('geçmiş varsa geri döner', async () => {
    await renderForm({ fallback: '/hos-geldiniz' });
    await fireEvent.press(screen.getByRole('button', { name: 'Geri' }));
    const { router } = jest.requireMock('expo-router');
    expect(router.back).toHaveBeenCalled();
  });

  it('geçmiş yoksa da geri düğmesi görünür ve verilen ekrana döner', async () => {
    mockHistory.canGoBack = false;
    await renderForm({ fallback: '/hos-geldiniz' });
    await fireEvent.press(screen.getByRole('button', { name: 'Geri' }));
    const { router } = jest.requireMock('expo-router');
    expect(router.replace).toHaveBeenCalledWith('/hos-geldiniz');
  });

  it('canGoBack kapalıysa geri düğmesi yoktur', async () => {
    await renderForm({ canGoBack: false });
    expect(screen.queryByRole('button', { name: 'Geri' })).toBeNull();
    expect(screen.getByRole('header', { name: 'Profil' })).toBeTruthy();
  });

  it('başlık, ScreenHeader başlığıyla aynı sınırda büyür', async () => {
    await renderForm();
    const form = screen.getByRole('header', { name: 'Profil' }).props.maxFontSizeMultiplier;
    screen.unmount();
    await render(<ScreenHeader title="Ayarlar" onBack={jest.fn()} />);
    const other = screen.getByRole('header', { name: 'Ayarlar' }).props.maxFontSizeMultiplier;
    expect(form).toBe(other);
  });
});
