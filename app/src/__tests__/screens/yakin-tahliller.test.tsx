import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { router, useLocalSearchParams } from 'expo-router';
import type { ReactElement } from 'react';

import type { LabResult } from '@/models';
import { FontSize } from '@/constants/theme';
import { makeLab, makeLabFile } from '@/test-utils/lab-fakes';
import { makeLabHarness } from '@/test-utils/lab-providers';

import FamilyLabDetailRoute from '@/app/yakin/[kisiId]/tahliller/[id]';
import FamilyLabEditRoute from '@/app/yakin/[kisiId]/tahliller/[id]/duzenle';
import FamilyAddLabScreen from '@/app/yakin/[kisiId]/tahliller/ekle';
import FamilyLabsScreen from '@/app/yakin/[kisiId]/tahliller';

// Aile üyesinin yakın için açtığı tahlil ekranları (ADR-041, ADR-043).
jest.mock('@/services', () => ({}));
// Varsayılan yazı boyu: kutu boyları FontSize ile karşılaştırılır (jest'te fontScale 2'dir).
jest.mock('@/hooks/useFontScale', () => ({ useFontScale: () => 1 }));
let mockOnline = true;
jest.mock('@/hooks/useOnline', () => ({ useOnline: () => mockOnline }));
jest.mock('@/hooks/useCareSubject', () => ({
  useCareSubject: () => ({ patientId: 'fatma', name: 'Fatma Bulut' }),
}));
jest.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ session: { user: { id: 'aile' } } }) }));
jest.mock('@/hooks/useNow', () => ({ useNow: () => new Date(2026, 11, 6, 15, 0) }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useLocalSearchParams: jest.fn(),
}));
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual('react-native');
  return {
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
    SafeAreaView: View,
  };
});

const mine = makeLab('a', { title: 'Hemogram', createdBy: 'aile', takenOn: '2026-11-20' });
const patients = makeLab('b', { title: 'Tam idrar', createdBy: 'fatma', takenOn: '2026-11-02' });

async function show(element: ReactElement, labs: LabResult[] = [mine, patients]) {
  const harness = makeLabHarness(labs, {
    canEdit: () => mockOnline,
  });
  await render(element, { wrapper: harness.wrapper });
  return harness;
}

beforeEach(() => {
  mockOnline = true;
  jest.clearAllMocks();
  jest.mocked(useLocalSearchParams).mockReturnValue({ kisiId: 'fatma', id: 'a' });
});

describe('Aile: yakının tahlilleri', () => {
  it('başlıkta yakının adı; ekle yakının ekleme ekranını, kart detayı açar', async () => {
    await show(<FamilyLabsScreen />);
    await waitFor(() => expect(screen.getByText('Fatma Bulut tahlilleri')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Tahlil ekle' }));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/yakin/[kisiId]/tahliller/ekle',
      params: { kisiId: 'fatma' },
    });
    await fireEvent.press(screen.getByRole('button', { name: /^Hemogram/ }));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/yakin/[kisiId]/tahliller/[id]',
      params: { kisiId: 'fatma', id: 'a' },
    });
  });

  it('internet yokken ekle kapalıdır ve nedeni yazar', async () => {
    mockOnline = false;
    await show(<FamilyLabsScreen />);
    await waitFor(() => expect(screen.getByText('İnternet bağlantısı gerekiyor')).toBeTruthy());
    expect(screen.getByRole('button', { name: 'Tahlil ekle' })).toBeDisabled();
  });
});

describe('Aile: tahlil detayı', () => {
  it('kendi eklediği tahlili düzenleyip silebilir; düzenle yakının yolunu açar', async () => {
    await show(<FamilyLabDetailRoute />);
    await waitFor(() => expect(screen.getByText('Hemogram')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Bilgileri düzenle' }));
    expect(router.push).toHaveBeenCalledWith({
      pathname: '/yakin/[kisiId]/tahliller/[id]/duzenle',
      params: { kisiId: 'fatma', id: 'a' },
    });
    expect(screen.getByRole('button', { name: 'Tahlili sil' })).toBeTruthy();
  });

  it('hastanın eklediği tahlili de düzenler; silerken ekleyenin adını söyler', async () => {
    jest.mocked(useLocalSearchParams).mockReturnValue({ kisiId: 'fatma', id: 'b' });
    const harness = await show(<FamilyLabDetailRoute />);
    await waitFor(() => expect(screen.getByText('Tam idrar')).toBeTruthy());
    expect(screen.getByRole('button', { name: 'Bilgileri düzenle' })).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Tahlili sil' }));
    expect(screen.getByText('Bu tahlili Fatma Bulut ekledi. Silinsin mi?')).toBeTruthy();
    await fireEvent.press(screen.getByRole('button', { name: 'Sil' }));
    await waitFor(() => expect(harness.repository.items.map((lab) => lab.id)).toEqual(['a']));
  });

  it('kendi eklediğini silerken olağan soru', async () => {
    await show(<FamilyLabDetailRoute />);
    await waitFor(() => expect(screen.getByText('Hemogram')).toBeTruthy());
    await fireEvent.press(screen.getByRole('button', { name: 'Tahlili sil' }));
    expect(screen.getByText('Tahlil silinsin mi?')).toBeTruthy();
  });

  it('internet yokken hiçbir tahlil değiştirilemez ve nedeni yazar', async () => {
    mockOnline = false;
    await show(<FamilyLabDetailRoute />);
    await waitFor(() => expect(screen.getByText('Hemogram')).toBeTruthy());
    expect(screen.queryByRole('button', { name: 'Tahlili sil' })).toBeNull();
    expect(screen.getByText('İnternet bağlantısı gerekiyor')).toBeTruthy();
  });

  it('çevrimdışı uyarısı detayın en üstünde, sayfaların üstünde görünür; internet gelince kalkar', async () => {
    mockOnline = false;
    const sayfali = makeLab('a', {
      title: 'Hemogram',
      createdBy: 'aile',
      files: ['f1', 'f2', 'f3', 'f4'].map((id) => makeLabFile(id)),
    });
    await show(<FamilyLabDetailRoute />, [sayfali]);
    await waitFor(() => expect(screen.getByText('Hemogram')).toBeTruthy());
    const text = JSON.stringify(screen.toJSON());
    expect(text.indexOf('İnternet bağlantısı gerekiyor')).toBeGreaterThan(-1);
    expect(text.indexOf('İnternet bağlantısı gerekiyor')).toBeLessThan(text.indexOf('Hemogram'));
    expect(screen.getByTestId('cevrimdisi-uyarisi')).toBeTruthy();

    mockOnline = true;
    await screen.rerender(<FamilyLabDetailRoute />);
    expect(screen.queryByText('İnternet bağlantısı gerekiyor')).toBeNull();
    expect(screen.getByRole('button', { name: 'Tahlili sil' })).toBeTruthy();
  });

  it('düzenlerken internet giderse neden yazar ve Kaydet kapanır; gelince ikisi de düzelir', async () => {
    mockOnline = false;
    await show(<FamilyLabEditRoute />);
    await waitFor(() => expect(screen.getByTestId('lab-form')).toBeTruthy());
    expect(screen.getByTestId('cevrimdisi-uyarisi')).toBeTruthy();
    expect(screen.getByText('İnternet bağlantısı gerekiyor')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Kaydet' })).toBeDisabled();

    mockOnline = true;
    await screen.rerender(<FamilyLabEditRoute />);
    expect(screen.queryByText('İnternet bağlantısı gerekiyor')).toBeNull();
    expect(screen.getByRole('button', { name: 'Kaydet' })).toBeEnabled();
  });
});

describe('Aile: ortak tahlil formu', () => {
  it.each([
    ['ekle', () => <FamilyAddLabScreen />],
    ['düzenle', () => <FamilyLabEditRoute />],
  ])('%s: hastanın ekranlarıyla aynı form ve tarih alanı, çoklu tür', async (_, route) => {
    await show(route());
    await waitFor(() => expect(screen.getByTestId('lab-form')).toBeTruthy());
    expect(screen.getByLabelText('Tahlil tarihi')).toHaveStyle({ fontSize: FontSize.body });
    expect(screen.getByRole('button', { name: 'Tahlil tarihini bugün yap' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /(gün|ay) (geri|ileri) al/ })).toBeNull();
    expect(screen.getAllByRole('checkbox', { name: /^Tür / }).length).toBeGreaterThan(1);
  });

  it('düzenle: yazılan tarih ve iki tür kaydedilir', async () => {
    const harness = await show(<FamilyLabEditRoute />);
    await waitFor(() => expect(screen.getByDisplayValue('20.11.2026')).toBeTruthy());
    await fireEvent.changeText(screen.getByLabelText('Tahlil tarihi'), '01122026');
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Tür İdrar' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Kaydet' }));
    await waitFor(() => expect(router.back).toHaveBeenCalled());
    expect(harness.repository.items.find((lab) => lab.id === 'a')).toMatchObject({
      takenOn: '2026-12-01',
      kinds: ['kan', 'idrar'],
    });
  });
});
