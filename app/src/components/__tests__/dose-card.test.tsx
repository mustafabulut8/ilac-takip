import { fireEvent, render, screen } from '@testing-library/react-native';

import type { Dose } from '@/models';
import { makeMedication } from '@/test-utils/fakes';

import { DoseCard } from '../dose-card';

jest.mock('@/hooks/useMedicationPhoto', () => ({ useMedicationPhoto: () => null }));

const base: Dose = {
  medication: makeMedication({ name: 'Metformin' }),
  date: '2026-11-16',
  time: '08:00',
  status: 'alindi',
  takenAt: new Date(2026, 10, 16, 6, 50).toISOString(),
};

describe('DoseCard: zamanlama (Geçmiş)', () => {
  it('erken alınan dozda süreyi yazar ve ekran okuyucuya da söyler', async () => {
    await render(
      <DoseCard dose={{ ...base, timing: { kind: 'erken', offsetMs: -70 * 60_000 } }} />,
    );
    expect(screen.getByText('Erken alındı · 1 saat 10 dakika önce')).toBeTruthy();
    expect(screen.getByLabelText(/Erken alındı · 1 saat 10 dakika önce/)).toBeTruthy();
  });

  it('zamanında alınan dozda ek yazı yoktur', async () => {
    await render(<DoseCard dose={{ ...base, timing: { kind: 'zamaninda', offsetMs: 0 } }} />);
    expect(screen.queryByText(/alındı ·/)).toBeNull();
  });

  it('silinmiş ilacın adında "(silindi)" yazar', async () => {
    const medication = makeMedication({ name: 'Metformin', deletedAt: '2026-11-17T00:00:00.000Z' });
    await render(<DoseCard dose={{ ...base, medication }} />);
    expect(screen.getByText('Metformin (silindi)')).toBeTruthy();
  });
});

describe('DoseCard: "Dinle" (Bugün)', () => {
  it('onListen verilirse doz satırında "Dinle" düğmesi çıkar ve dozu okutur', async () => {
    const onListen = jest.fn();
    await render(<DoseCard dose={{ ...base, status: 'bekliyor' }} onListen={onListen} />);
    await fireEvent.press(screen.getByLabelText('Metformin, saat 08:00 dozunu sesli dinle'));
    expect(onListen).toHaveBeenCalledTimes(1);
  });

  it('onListen verilmezse (Geçmiş) düğme yoktur', async () => {
    await render(<DoseCard dose={base} />);
    expect(screen.queryByText('Dinle')).toBeNull();
  });
});
