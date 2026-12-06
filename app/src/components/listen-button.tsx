import { SecondaryButton } from './secondary-button';

type ListenButtonProps = {
  medicationName: string;
  time: string;
  onListen: () => void;
};

/** Büyük "Dinle" düğmesi (56pt): dozu sesli okutur; ekran okuyucu ilacı ve saati söyler. */
export function ListenButton({ medicationName, time, onListen }: ListenButtonProps) {
  return (
    <SecondaryButton
      label="Dinle"
      icon="speaker"
      accessibilityLabel={`${medicationName}, saat ${time} dozunu sesli dinle`}
      onPress={onListen}
    />
  );
}
