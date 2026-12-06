import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Spacing } from '@/constants/theme';
import { useLabFileActions } from '@/hooks/useLabFileActions';
import { useLabFileUri } from '@/hooks/useLabFileUri';
import type { LabFile, LabResult } from '@/models';
import { useLabResults } from '@/hooks/useLabResults';

import { AppText } from '../app-text';
import { Icon } from '../icon';
import { IconButton } from '../icon-button';
import { PrimaryButton } from '../primary-button';
import { SecondaryButton } from '../secondary-button';
import { LabNotFound } from './lab-not-found';
import { ZoomableImage } from './zoomable-image';

/** Tam ekran sayfa: fotoğraf yakınlaştırılır; sayfalar arasında büyük düğmelerle geçilir. */
export function LabPageScreen({ id, index }: { id: string; index: number }) {
  const { labs, isLoaded } = useLabResults();
  const actions = useLabFileActions(id);
  const insets = useSafeAreaInsets();
  const lab = labs.find((item) => item.id === id);
  const total = lab?.files.length ?? 0;
  const position = clampIndex(index, total);
  const file = lab?.files[position];

  if (!lab || !file) return isLoaded ? <LabNotFound /> : null;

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
        {file.kind === 'pdf' ? (
          <PdfPage file={file} busy={actions.busy} onOpen={() => void actions.open(file.id)} />
        ) : (
          <PhotoPage lab={lab} file={file} label={`${lab.title}, ${position + 1}. sayfa`} />
        )}
      </View>
      <PageShare
        error={actions.error}
        busy={actions.busy}
        onShare={() => void actions.sharePage(file.id)}
      />
      {total > 1 && <PageNav position={position} total={total} />}
    </View>
  );
}

/** Adresteki sıra geçersizse ilk veya son sayfa. */
function clampIndex(index: number, total: number) {
  return Math.min(Math.max(index, 0), Math.max(total - 1, 0));
}

/** PDF sayfası: adı ve büyük "PDF’i aç" düğmesi. */
function PdfPage({ file, busy, onOpen }: { file: LabFile; busy: boolean; onOpen: () => void }) {
  return (
    <View style={styles.pdf}>
      <Icon name="document" size={96} color={Colors.textOnColor} />
      <AppText size="subtitle" weight="bold" center color={Colors.textOnColor}>
        {file.displayName || 'PDF belgesi'}
      </AppText>
      <PrimaryButton label="PDF’i aç" icon="document" disabled={busy} onPress={onOpen} />
    </View>
  );
}

type ShareProps = { error: string | null; busy: boolean; onShare: () => void };

function PageShare({ error, busy, onShare }: ShareProps) {
  return (
    <View style={styles.share}>
      {error ? (
        <AppText center color={Colors.textOnColor}>
          {error}
        </AppText>
      ) : null}
      <SecondaryButton
        label="Bu sayfayı paylaş"
        icon="share"
        compact
        disabled={busy}
        onPress={onShare}
      />
    </View>
  );
}

/** Fotoğraf sayfası: yakınlaştırılabilir; adres yoksa (indirilemedi) açıklama. */
function PhotoPage({ lab, file, label }: { lab: LabResult; file: LabFile; label: string }) {
  const uri = useLabFileUri(lab, file, 'page');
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
  pdf: { alignItems: 'center', gap: Spacing.four, padding: Spacing.screen },
  share: { gap: Spacing.two, paddingHorizontal: Spacing.screen },
  nav: { flexDirection: 'row', gap: Spacing.three, padding: Spacing.screen },
  navButton: { flex: 1 },
});
