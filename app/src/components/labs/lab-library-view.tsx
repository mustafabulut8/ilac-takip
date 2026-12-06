import { StyleSheet, View } from 'react-native';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useLabLibrary } from '@/hooks/useLabLibrary';
import type { LabResult } from '@/models';

import { AppText } from '../app-text';
import { Banner } from '../banner';
import { Icon } from '../icon';
import { PrimaryButton } from '../primary-button';
import { LabFilters } from './lab-filters';
import { LabGrid } from './lab-grid';

/** ADR-028: uygulama tahlil değerlerini okumaz ve yorumlamaz; ekranda her zaman yazar. */
const LAB_DISCLAIMER =
  'Uygulama tahlil sonuçlarınızı okumaz ve yorumlamaz. Sonuçlarınızı doktorunuzla değerlendirin.';

type LabLibraryViewProps = {
  onAdd: (() => void) | null;
  onOpen: (lab: LabResult) => void;
  /** Sade mod: büyük yazı, filtre ve arama yok (ana akış sade kalsın). */
  simple?: boolean;
  /** Ekle düğmesinin altındaki not (aile çevrimdışıyken "İnternet bağlantısı gerekiyor"). */
  addHint?: string | null;
};

/** Tahlillerim içeriği; standart sekme, sade ekran ve aile ekranı aynısını kullanır. */
export function LabLibraryView({ onAdd, onOpen, simple, addHint }: LabLibraryViewProps) {
  const library = useLabLibrary();
  const hasLabs = library.total > 0;
  return (
    <View style={styles.view}>
      {library.warnings.map((warning) => (
        <Banner key={warning} tone="danger" icon="warning" title={warning} />
      ))}
      {library.isLoaded && !hasLabs && <EmptyLabs simple={simple} />}
      <View style={styles.add}>
        <PrimaryButton
          label="Tahlil ekle"
          icon="plus"
          onPress={() => onAdd?.()}
          disabled={!onAdd}
        />
        {addHint ? (
          <AppText center color={Colors.textSecondary}>
            {addHint}
          </AppText>
        ) : null}
      </View>
      {hasLabs && !simple && (
        <LabFilters
          years={library.years}
          year={library.year}
          onYear={library.setYear}
          kind={library.kind}
          onKind={library.setKind}
          query={library.query}
          onQuery={library.setQuery}
        />
      )}
      {hasLabs && <LabCount total={library.total} shown={library.shownCount} simple={simple} />}
      <LabGrid groups={library.groups} onOpen={onOpen} simple={simple} />
      <Banner tone="info" icon="info" title={LAB_DISCLAIMER} />
    </View>
  );
}

function EmptyLabs({ simple }: { simple?: boolean }) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIcon}>
        <Icon name="labs" size={72} color={Colors.primary} />
      </View>
      <AppText size="title" weight="bold" center>
        Henüz tahlil eklemediniz
      </AppText>
      <AppText size={simple ? 'large' : 'body'} color={Colors.textSecondary} center>
        Tahlil sonucunun fotoğrafını çekerek saklayabilirsiniz.
      </AppText>
    </View>
  );
}

/** "3 tahlil" ya da filtre varken "5 tahlilden 2 tanesi gösteriliyor". */
function LabCount({ total, shown, simple }: { total: number; shown: number; simple?: boolean }) {
  return (
    <View style={styles.add}>
      <AppText
        size={simple ? 'large' : 'body'}
        color={Colors.textSecondary}
        accessibilityLiveRegion="polite">
        {shown === total ? `${total} tahlil` : `${total} tahlilden ${shown} tanesi gösteriliyor`}
      </AppText>
      {shown === 0 && (
        <AppText size="subtitle" weight="bold" center>
          Aramanıza uyan tahlil yok.
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  view: { gap: Spacing.screen },
  add: { gap: Spacing.two },
  empty: { alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.four },
  emptyIcon: {
    width: 140,
    height: 140,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radius.pill,
    backgroundColor: Colors.primarySoft,
  },
});
