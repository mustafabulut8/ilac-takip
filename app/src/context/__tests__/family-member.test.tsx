import { render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Text } from 'react-native';

import { useCareSubject } from '../care-subject';
import { FamilyMemberProvider } from '../family-member';

jest.mock('@/services', () => ({ familyServicesFor: () => ({}) }));
jest.mock('../medications', () => ({
  MedicationsProvider: ({ children }: { children: ReactNode }) => children,
}));

function SubjectName() {
  const subject = useCareSubject();
  return <Text>{`ad:${subject?.name ?? ''}`}</Text>;
}

const tree = (patientId: string, name: string) => (
  <FamilyMemberProvider patientId={patientId} name={name}>
    <SubjectName />
  </FamilyMemberProvider>
);

describe('FamilyMemberProvider', () => {
  it('alt ekrana geçince adresten ad gelmese de yakının adı korunur (silme onayında ad)', async () => {
    // Expo Router düzen dosyasına odaktaki ekranın parametrelerini verir: liste → detay
    // geçişinde `ad` gelmez.
    const view = await render(tree('fatma', 'Fatma Bulut'));
    expect(screen.getByText('ad:Fatma Bulut')).toBeTruthy();
    await view.rerender(tree('fatma', ''));
    expect(screen.getByText('ad:Fatma Bulut')).toBeTruthy();
  });

  it('başka bir yakına geçince eski ad taşınmaz', async () => {
    const view = await render(tree('fatma', 'Fatma Bulut'));
    await view.rerender(tree('ali', ''));
    expect(screen.getByText('ad:')).toBeTruthy();
    await view.rerender(tree('ali', 'Ali Bulut'));
    expect(screen.getByText('ad:Ali Bulut')).toBeTruthy();
  });
});
