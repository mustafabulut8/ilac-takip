import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, type ViewStyle } from 'react-native';

import { MinButtonHeight } from '@/constants/theme';

import { ListenButton } from '../listen-button';

describe('ListenButton ("Dinle")', () => {
  it('hoparlör simgesi ve "Dinle" yazısıyla, en az 56pt ve ekran okuyucu etiketli', async () => {
    const onListen = jest.fn();
    await render(<ListenButton medicationName="Parol" time="08:00" onListen={onListen} />);
    expect(screen.getByText('Dinle')).toBeTruthy();
    const button = screen.getByRole('button', { name: 'Parol, saat 08:00 dozunu sesli dinle' });
    const style = StyleSheet.flatten(button.props.style as ViewStyle);
    expect(style?.minHeight).toBeGreaterThanOrEqual(MinButtonHeight);

    await fireEvent.press(button);
    await fireEvent.press(button);
    expect(onListen).toHaveBeenCalledTimes(2);
  });
});
