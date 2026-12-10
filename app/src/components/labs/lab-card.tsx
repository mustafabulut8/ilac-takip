import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';

import { Colors, Radius, Shadow, Spacing } from '@/constants/theme';
import { useLabFileUri } from '@/hooks/useLabFileUri';
import { useLabResults } from '@/hooks/useLabResults';
import type { LabResult } from '@/models';
import { labMetaOf } from '@/utils/lab-library';

import { AppText } from '../app-text';
import { Icon } from '../icon';

/**
 * Izgaradaki tahlil kartı: küçük resim (PDF'te belge ikonu), başlık, tür ve tarih. Sunucuya
 * henüz gitmemiş tahlilde "Gönderilmedi" yazar (ADR-041).
 */
export function LabCard({
  lab,
  onPress,
  simple,
  fullWidth,
}: {
  lab: LabResult;
  onPress: () => void;
  /** Tek sütunda (büyük yazı): kart esnemez, yüksekliği içeriğine göre. */
  fullWidth?: boolean;
  /** Sade modda en küçük yazı 20pt. */
  simple?: boolean;
}) {
  const cover = lab.files.find((file) => file.kind === 'image') ?? lab.files[0];
  const thumb = useLabFileUri(lab, cover, 'thumb');
  const meta = labMetaOf(lab);
  const pages = lab.files.length > 1 ? `${lab.files.length} sayfa` : null;
  const textSize = simple ? 'large' : 'small';
  const unsent = useLabResults().unsent.has(lab.id) ? 'Gönderilmedi' : null;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[lab.title, meta, pages, unsent?.toLocaleLowerCase('tr')]
        .filter(Boolean)
        .join(', ')}
      onPress={onPress}
      style={({ pressed }) => [styles.card, fullWidth && styles.full, pressed && styles.pressed]}>
      <CardCover uri={thumb} isPdf={cover?.kind === 'pdf'} />
      <View style={styles.texts}>
        <AppText weight="bold" size={simple ? 'large' : 'body'}>
          {lab.title}
        </AppText>
        <AppText size={textSize} color={Colors.textSecondary}>
          {meta}
        </AppText>
        {pages && (
          <AppText size={textSize} color={Colors.textSecondary}>
            {pages}
          </AppText>
        )}
        {unsent && (
          <AppText size={textSize} weight="bold" color={Colors.textSecondary}>
            {unsent}
          </AppText>
        )}
      </View>
    </Pressable>
  );
}

/** Küçük resim; yoksa (PDF ya da henüz inmemiş) ikon. */
function CardCover({ uri, isPdf }: { uri: string | null; isPdf: boolean }) {
  if (uri) return <Image source={uri} style={styles.thumb} contentFit="cover" />;
  return (
    <View style={[styles.thumb, styles.placeholder]}>
      <Icon name={isPdf ? 'document' : 'labs'} size={56} color={Colors.primary} />
      {isPdf && (
        <AppText weight="bold" color={Colors.primary}>
          PDF
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minHeight: 220,
    overflow: 'hidden',
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
    boxShadow: Shadow.card,
  },
  full: { flex: 0 },
  pressed: { opacity: 0.8 },
  thumb: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: Colors.surface,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    backgroundColor: Colors.primarySoft,
  },
  texts: {
    gap: Spacing.one,
    padding: Spacing.three,
  },
});
