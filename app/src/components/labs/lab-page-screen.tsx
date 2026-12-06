import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';
import { useLabFileUri } from '@/hooks/useLabFileUri';
import { useLabResults } from '@/hooks/useLabResults';

import { AppText } from '../app-text';
import { IconButton } from '../icon-button';
import { SecondaryButton } from '../secondary-button';
import { LabNotFound } from './lab-not-found';
import { ZoomableImage } from './zoomable-image';

/** Tam ekran sayfa: fotoğraf yakınlaştırılır; sayfalar arasında büyük düğmelerle geçilir. */
export function LabPageScreen({ id, index }: { id: string; index: number }) {
  const { labs, isLoaded } = useLabResults();
  const insets = useSafeAreaInsets();
  const lab = labs.find((item) => item.id === id);
  const total = lab?.files.length ?? 0;
  const position = clampIndex(index, total);
  const uri = useLabFileUri(lab, lab?.files[position], 'page');

  if (!lab || total === 0) return isLoaded ? <LabNotFound /> : null;

  return (
    <View style={[styles.container, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <View style={styles.top}>
        <AppText size="subtitle" weight="bold" color={Colors.textOnColor} style={styles.title}>
          {total > 1 ? `${position + 1} / ${total}` : lab.title}
        </AppText>
        <IconButton
          icon="close"
          accessibilityLabel="Kapat"
          color={Colors.text}
          background={Colors.card}
          onPress={() => router.back()}
        />
      </View>
      <View style={styles.page}>
        <PageView uri={uri} label={`${lab.title}, ${position + 1}. sayfa`} />
      </View>
      {total > 1 && <PageNav position={position} total={total} />}
    </View>
  );
}

/** Adresteki sıra geçersizse ilk veya son sayfa. */
function clampIndex(index: number, total: number) {
  return Math.min(Math.max(index, 0), Math.max(total - 1, 0));
}

function PageView({ uri, label }: { uri: string | null; label: string }) {
  if (uri) return <ZoomableImage uri={uri} label={label} />;
  return (
    <AppText center color={Colors.textOnColor}>
      Sayfa yüklenemedi. İnternet bağlantınızı kontrol edin.
    </AppText>
  );
}

/** Büyük "Önceki" ve "Sonraki" düğmeleri; sayfa sırası adreste (`i`) tutulur. */
function PageNav({ position, total }: { position: number; total: number }) {
  const go = (next: number) => router.setParams({ i: String(next) });
  return (
    <View style={styles.nav}>
      <SecondaryButton
        label="Önceki"
        icon="back"
        disabled={position === 0}
        onPress={() => go(position - 1)}
        style={styles.navButton}
      />
      <SecondaryButton
        label="Sonraki"
        icon="forward"
        disabled={position === total - 1}
        onPress={() => go(position + 1)}
        style={styles.navButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000000' },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.screen,
    paddingVertical: Spacing.two,
  },
  title: { flex: 1 },
  page: { flex: 1, justifyContent: 'center' },
  nav: { flexDirection: 'row', gap: Spacing.three, padding: Spacing.screen },
  navButton: { flex: 1 },
});
