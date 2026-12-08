import { fireEvent, render, screen } from '@testing-library/react-native';

import type { MedicationWizard } from '@/hooks/useMedicationWizard';
import { draftFromMedication, type MedicationReminder } from '@/models';
import { makeMedication } from '@/test-utils/fakes';

import { SummaryStep } from '../summary-step';

jest.mock('@/hooks/useMedicationWizard', () => ({}));
const mockSubject = { value: null as { patientId: string; name: string } | null };
jest.mock('@/hooks/useCareSubject', () => ({ useCareSubject: () => mockSubject.value }));
jest.mock('@/hooks/useMedicationPhoto', () => ({ useMedicationPhoto: () => null }));

function renderStep(isEditing: boolean, reminder: MedicationReminder = 'general') {
  const draft = draftFromMedication(makeMedication({ mealTiming: 'full', reminder }));
  const update = jest.fn();
  const wizard = {
    draft,
    update,
    isEditing,
    isComplete: true,
    editStep: jest.fn(),
  } as unknown as MedicationWizard;
  return { update, view: render(<SummaryStep wizard={wizard} />) };
}

const checked = (name: RegExp) => screen.getByRole('radio', { name }).props.accessibilityState;

describe('SummaryStep: "Bu ilaç için" hatırlatma (ADR-045)', () => {
  beforeEach(() => {
    mockSubject.value = null;
  });

  it('düzenlemede üç seçenek; varsayılan Genel ayar; seçilen taslağa yazılır', async () => {
    const { update, view } = renderStep(true);
    await view;
    expect(screen.getByText('Bu ilaç için')).toBeTruthy();
    expect(checked(/^Genel ayar/)).toEqual({ checked: true });
    expect(checked(/^Sessiz/)).toEqual({ checked: false });
    expect(checked(/^Hatırlatma yok/)).toEqual({ checked: false });
    await fireEvent.press(screen.getByRole('radio', { name: /^Hatırlatma yok/ }));
    expect(update).toHaveBeenCalledWith({ reminder: 'off' });
  });

  it('kayıtlı seçim işaretli gelir', async () => {
    await renderStep(true, 'silent').view;
    expect(checked(/^Sessiz/)).toEqual({ checked: true });
  });

  it('yeni ilaç eklerken de görünür; varsayılan Genel ayar', async () => {
    const { update, view } = renderStep(false);
    await view;
    expect(screen.getByText('Bu ilaç için')).toBeTruthy();
    expect(checked(/^Genel ayar/)).toEqual({ checked: true });
    await fireEvent.press(screen.getByRole('radio', { name: /^Sessiz/ }));
    expect(update).toHaveBeenCalledWith({ reminder: 'silent' });
  });

  it('aile yakının ilacını düzenlerken de görünür ve değiştirebilir', async () => {
    mockSubject.value = { patientId: 'fatma', name: 'Fatma Bulut' };
    const { update, view } = renderStep(true, 'off');
    await view;
    expect(checked(/^Hatırlatma yok/)).toEqual({ checked: true });
    await fireEvent.press(screen.getByRole('radio', { name: /^Genel ayar/ }));
    expect(update).toHaveBeenCalledWith({ reminder: 'general' });
  });
});
