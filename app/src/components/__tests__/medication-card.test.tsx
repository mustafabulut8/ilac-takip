import { render, screen } from '@testing-library/react-native';

import { makeMedication } from '@/test-utils/fakes';

import { MedicationCard } from '../medication-card';

// Fotoğraf adresi servis katmanından gelir; bileşen testinde gerekmez.
jest.mock('@/hooks/useMedicationPhoto', () => ({ useMedicationPhoto: () => null }));

describe('MedicationCard', () => {
  const course = makeMedication({ startDate: '2026-11-10', duration: { kind: 'days', count: 7 } });
  const renderCard = (now: Date) =>
    render(
      <MedicationCard
        medication={course}
        now={now}
        onToggleMarkedLow={jest.fn()}
        onRemove={jest.fn()}
      />,
    );

  it('kürün son günü bitince "Süresi tamamlandı" yazar', async () => {
    await renderCard(new Date(2026, 10, 17, 9, 0));
    expect(screen.getByText('Süresi tamamlandı')).toBeTruthy();
  });

  it('kürün son günü (16 Kasım) henüz bitmiş sayılmaz', async () => {
    await renderCard(new Date(2026, 10, 16, 23, 0));
    expect(screen.queryByText('Süresi tamamlandı')).toBeNull();
    expect(screen.getByText('7 gün')).toBeTruthy();
  });

  it('sürekli ilaçta yazmaz; adetli stok ve "Bitmek üzere" gösterir', async () => {
    await render(
      <MedicationCard
        medication={makeMedication({ stock: 3 })}
        now={new Date(2030, 0, 1)}
        onToggleMarkedLow={jest.fn()}
        onRemove={jest.fn()}
      />,
    );
    expect(screen.queryByText('Süresi tamamlandı')).toBeNull();
    expect(screen.getByText('3 adet kaldı')).toBeTruthy();
    expect(screen.getByText('Bitmek üzere')).toBeTruthy();
  });

  it('"İlaç bilgisi" düğmesi yoktur (yapay zekâ bölümü gelecek çalışma, ADR-047)', async () => {
    await renderCard(new Date(2026, 10, 12, 9, 0));
    expect(screen.queryByText('İlaç bilgisi')).toBeNull();
    expect(screen.queryByRole('button', { name: /ilaç bilgisi/i })).toBeNull();
    expect(screen.getByRole('button', { name: `${course.name}: düzenle` })).toBeTruthy();
  });
});
