import { render, screen } from '@testing-library/react-native';

import { AccountDeletedNotice } from '../account-deleted-notice';

const mockAuth = { accountDeleted: false };
jest.mock('@/hooks/useAuth', () => ({ useAuth: () => mockAuth }));

describe('AccountDeletedNotice', () => {
  it('hesap silindiyse "Hesabınız silindi" yazar', async () => {
    mockAuth.accountDeleted = true;
    await render(<AccountDeletedNotice />);
    expect(screen.getByText('Hesabınız silindi')).toBeTruthy();
  });

  it('normal açılışta bir şey göstermez', async () => {
    mockAuth.accountDeleted = false;
    await render(<AccountDeletedNotice />);
    expect(screen.queryByText('Hesabınız silindi')).toBeNull();
  });
});
