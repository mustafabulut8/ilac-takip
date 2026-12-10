import { render, screen } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { makeLab } from '@/test-utils/lab-fakes';
import { makeMedication } from '@/test-utils/fakes';

import { DoseCard } from '../dose-card';
import { LabGrid } from '../labs/lab-grid';
import { MedicationCard } from '../medication-card';

// Telefonun yazı boyu ayarı (D1 taraması): büyükse yan yana dizilim alt alta geçer.
const mockFont = { scale: 1 };
jest.mock('@/hooks/useFontScale', () => ({ useFontScale: () => mockFont.scale }));
jest.mock('@/hooks/useMedicationPhoto', () => ({ useMedicationPhoto: () => null }));
jest.mock('@/hooks/useLabFileUri', () => ({ useLabFileUri: () => null }));
jest.mock('@/hooks/useLabResults', () => ({ useLabResults: () => ({ unsent: new Set(['a']) }) }));

const direction = (testId: string) =>
  screen.getAllByTestId(testId).map((item) => StyleSheet.flatten(item.props.style).flexDirection);

const medication = makeMedication({ name: 'Atorvastatin', dose: '20 mg' });
const dose = { medication, date: '2026-12-10', time: '08:00', status: 'bekliyor' as const };
const labs = [makeLab('a', { title: 'Hemogram' }), makeLab('b', { title: 'Tam idrar' })];
const groups = [{ year: 2026, months: [{ month: 12, label: 'Aralık', labs }] }];

const screens = [
  ['Bugün: doz kartı (fotoğraf ve yazılar)', 'doz-karti-ust', () => <DoseCard dose={dose} />],
  [
    'İlaçlarım: ilaç kartı (fotoğraf ve yazılar)',
    'ilac-karti-ust',
    () => (
      <MedicationCard
        medication={medication}
        now={new Date(2026, 11, 10, 9, 0)}
        onToggleMarkedLow={jest.fn()}
        onRemove={jest.fn()}
      />
    ),
  ],
  [
    'Tahlillerim: iki sütunlu ızgara',
    'tahlil-satiri',
    () => <LabGrid groups={groups} onOpen={jest.fn()} />,
  ],
] as const;

describe('büyük yazıda dar sütun kalmaz (kelime ortadan bölünmez)', () => {
  it('Tahlillerim (Sade): yazı zaten büyük, varsayılan boyda da tek sütun', async () => {
    mockFont.scale = 1;
    await render(<LabGrid groups={groups} onOpen={jest.fn()} simple />);
    expect(direction('tahlil-satiri')).toEqual(['column']);
  });

  it.each(screens)('%s: olağan boyda yan yana', async (_, testId, view) => {
    mockFont.scale = 1;
    await render(view());
    expect(direction(testId)).toEqual(expect.arrayContaining(['row']));
    expect(direction(testId)).not.toContain('column');
  });

  it.each(screens)('%s: yazı büyükse alt alta', async (_, testId, view) => {
    mockFont.scale = 1.6;
    await render(view());
    expect(direction(testId).every((value) => value === 'column')).toBe(true);
  });
});
