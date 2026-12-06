import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, type ViewStyle } from 'react-native';

import { Colors } from '@/constants/theme';
import type { FamilyAlertKind, FamilyAlertNotice } from '@/models';

import { RecentAlerts } from '../family/recent-alerts';

const notice = (kind: FamilyAlertKind): FamilyAlertNotice => ({
  deliveryId: `t-${kind}`,
  sentAt: '2026-12-05T05:31:00Z',
  patientId: 'p',
  doseId: 'd',
  medicationName: 'Aspirin',
  kind,
  scheduledAt: new Date(2026, 11, 5, 8, 0).toISOString(),
  takenAt: null,
});

/** Başlığı saran ilk renkli kutunun (uyarı kartı) zemin rengi. */
function backgroundOf(title: string) {
  let node = screen.getByText(title).parent;
  while (node) {
    const style = StyleSheet.flatten(node.props.style as ViewStyle) ?? {};
    if (style.backgroundColor) return style.backgroundColor;
    node = node.parent;
  }
  return null;
}

describe('Son uyarılar: atlanan doz', () => {
  it('gri bilgi kartı: "<ad> <saat> <ilaç> dozunu atladı"; "Gördüm" ile kapanır', async () => {
    const onSeen = jest.fn();
    await render(
      <RecentAlerts
        alerts={[notice('skipped'), notice('missed')]}
        links={[{ personId: 'p', name: 'Murat', label: 'Babam' } as never]}
        onSeen={onSeen}
      />,
    );
    expect(screen.getByText('Murat 08:00 Aspirin dozunu atladı.')).toBeTruthy();
    expect(backgroundOf('Doz atlandı')).toBe(Colors.neutralSoft);
    expect(backgroundOf('Doz işaretlenmedi')).toBe(Colors.dangerSoft);

    await fireEvent.press(screen.getAllByRole('button', { name: 'Gördüm' })[0]!);
    expect(onSeen).toHaveBeenCalledWith('t-skipped');
  });
});
