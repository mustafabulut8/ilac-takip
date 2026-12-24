import { render, screen } from '@testing-library/react-native';

import KvkkScreen from '@/app/kvkk';

jest.mock('expo-router', () => ({
  router: { back: jest.fn(), replace: jest.fn(), canGoBack: () => true },
}));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

describe('Aydınlatma Metni ekranı', () => {
  it('başlığı ve metni gösterir; "Taslak" etiketi yoktur', async () => {
    await render(<KvkkScreen />);
    expect(screen.getByText('Aydınlatma Metni')).toBeTruthy();
    expect(screen.queryByText('Taslak')).toBeNull();
  });
});
