import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';

import { AppText } from '../app-text';
import { Icon } from '../icon';

/** Sayfanın küçük görünümü: fotoğraf veya PDF ikonu ve dosya adı. */
export function LabPageThumb({
  uri,
  isPdf,
  name,
  size = 120,
}: {
  uri: string | null;
  isPdf: boolean;
  name?: string;
  size?: number;
}) {
  const shape = { width: size, height: size };
  if (uri && !isPdf) {
    return <Image source={uri} style={[styles.thumb, shape]} contentFit="cover" />;
  }
  return (
    <View style={[styles.thumb, styles.placeholder, shape]}>
      <Icon name={isPdf ? 'document' : 'labs'} size={40} color={Colors.primary} />
      <AppText size="small" weight="bold" color={Colors.primary} center>
        {isPdf ? name || 'PDF' : 'Sayfa'}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  thumb: { borderRadius: Radius.button, backgroundColor: Colors.surface },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    padding: Spacing.two,
    backgroundColor: Colors.primarySoft,
  },
});
