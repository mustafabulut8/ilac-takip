import { useWindowDimensions } from 'react-native';

/** Telefonun yazı boyu ayarı (1 = varsayılan); dar yerlerde yan yana dizilimi seçmek için. */
export function useFontScale() {
  return useWindowDimensions().fontScale;
}
