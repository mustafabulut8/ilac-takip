import { StyleSheet, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';

import { AppText } from '../app-text';
import { SecondaryButton } from '../secondary-button';

type LabPageSourcesProps = {
  onCamera: () => void;
  onGallery: () => void;
  /** PDF/dosya yükleme; sade modda yoktur. */
  onDocument?: () => void;
  disabled?: boolean;
  /** Sade modda düğmeler ana boyda (56pt) ve yazı büyük. */
  simple?: boolean;
};

/** Sayfa ekleme düğmeleri: Fotoğraf çek, Galeriden seç, (standartta) Dosya yükle. */
export function LabPageSources({
  onCamera,
  onGallery,
  onDocument,
  disabled,
  simple,
}: LabPageSourcesProps) {
  return (
    <View style={styles.row}>
      <SecondaryButton
        label="Fotoğraf çek"
        icon="camera"
        compact={!simple}
        disabled={disabled}
        onPress={onCamera}
      />
      <SecondaryButton
        label="Galeriden seç"
        icon="gallery"
        compact={!simple}
        disabled={disabled}
        onPress={onGallery}
      />
      {onDocument && (
        <SecondaryButton
          label="Dosya yükle (PDF)"
          icon="document"
          compact
          disabled={disabled}
          onPress={onDocument}
        />
      )}
      {disabled && (
        <AppText color={Colors.textSecondary}>Bir tahlile en fazla 10 sayfa eklenebilir.</AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { gap: Spacing.two },
});
