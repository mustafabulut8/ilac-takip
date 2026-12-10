import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Colors, Radius, Spacing } from '@/constants/theme';
import { useLabDetail } from '@/hooks/useLabDetail';
import { useLabFileActions } from '@/hooks/useLabFileActions';
import { useLabFileUri } from '@/hooks/useLabFileUri';
import { useLabPagePicker } from '@/hooks/useLabPagePicker';
import type { LabFile, LabResult } from '@/models';
import { labMetaOf } from '@/utils/lab-library';

import { AppText } from '../app-text';
import { Card } from '../card';
import { ConfirmDialog } from '../confirm-dialog';
import { FieldError } from '../form/field-error';
import { IconButton } from '../icon-button';
import { ScreenHeader } from '../screen-header';
import { SecondaryButton } from '../secondary-button';
import { OfflineNotice } from '../needs-internet';
import { LabNotFound } from './lab-not-found';
import { LabPageSources } from './lab-page-sources';
import { LabPageThumb } from './lab-page-thumb';
import type { LabRoutes } from './lab-routes';
import { LabShareButton } from './lab-share-button';

type LabDetailScreenProps = {
  id: string;
  routes: LabRoutes;
  simple?: boolean;
  /** Düzenlenemeyen tahlilde en üstte uyarı (aile: internet yok). */
  readOnlyNote?: string;
  /** Silme onayının başlığı (aile: "Bu tahlili Fatma ekledi. Silinsin mi?"). */
  deleteTitleOf?: (lab: LabResult) => string;
};

/** Tahlil detayı: bilgiler, sayfalar, sayfa ekleme, düzenle ve sil (ADR-041). */
export function LabDetailScreen({
  id,
  routes,
  simple,
  readOnlyNote,
  deleteTitleOf,
}: LabDetailScreenProps) {
  const detail = useLabDetail(id);
  const files = useLabFileActions(id);
  const insets = useSafeAreaInsets();
  const [confirming, setConfirming] = useState(false);
  const picker = useLabPagePicker({
    room: detail.room,
    onPicked: (sources) => void detail.addPages(sources),
    onError: detail.showError,
  });

  if (detail.isLoaded && !detail.lab) return <LabNotFound />;
  if (!detail.lab) return null;
  const { lab, canEdit } = detail;

  const remove = async () => {
    if (await detail.remove()) {
      setConfirming(false);
      router.back();
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Tahlil" onBack={() => router.back()} />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.five }]}>
        <ReadOnlyNotice canEdit={canEdit} note={readOnlyNote} />
        <LabInfoCard lab={lab} simple={simple} />

        <AppText size="subtitle" weight="bold" accessibilityRole="header">
          {`Sayfalar (${lab.files.length})`}
        </AppText>
        {lab.files.map((file, index) => (
          <PageRow
            key={file.id}
            lab={lab}
            file={file}
            index={index}
            editable={canEdit && lab.files.length > 1}
            busy={detail.busy}
            onOpen={() =>
              file.kind === 'pdf'
                ? void files.open(file.id)
                : router.push(routes.page(lab.id, index))
            }
            onMove={(offset) => void detail.moveFile(file.id, offset)}
            onRemove={() => void detail.removeFile(file.id)}
          />
        ))}
        {canEdit && (
          <LabPageSources
            simple={simple}
            disabled={detail.room === 0 || detail.busy}
            onCamera={picker.takePhoto}
            onGallery={picker.pickPhotos}
            onDocument={simple ? undefined : picker.pickDocuments}
          />
        )}
        <FieldError message={detail.error ?? files.error} />

        <LabShareButton mode={files.shareMode} busy={files.busy} onShare={files.share} />

        <DetailActions
          canEdit={canEdit}
          onEdit={() => router.push(routes.edit(lab.id))}
          onDelete={() => setConfirming(true)}
        />
      </ScrollView>
      <DeleteLabDialog
        lab={lab}
        visible={confirming}
        title={deleteTitleOf?.(lab)}
        busy={detail.busy}
        error={detail.error}
        onConfirm={remove}
        onCancel={() => setConfirming(false)}
      />
    </View>
  );
}

type DeleteLabDialogProps = {
  lab: LabResult;
  visible: boolean;
  /** Verilmezse olağan soru. */
  title?: string;
  busy: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Silme onayı; aile başkasının eklediğini silerken başlıkta ekleyenin adı yazar. */
function DeleteLabDialog({ lab, visible, title, error, ...actions }: DeleteLabDialogProps) {
  return (
    <ConfirmDialog
      visible={visible}
      icon="trash"
      title={title ?? 'Tahlil silinsin mi?'}
      message={`"${lab.title}" ve ${lab.files.length} sayfası silinecek. Bu işlem geri alınamaz.`}
      confirmLabel="Sil"
      error={visible ? error : null}
      {...actions}
    />
  );
}

/** Değiştirilemeyen tahlilde nedeni en üstte (aile: internet yok). */
function ReadOnlyNotice({ canEdit, note }: { canEdit: boolean; note?: string }) {
  return !canEdit && note ? <OfflineNotice title={note} /> : null;
}

function LabInfoCard({ lab, simple }: { lab: LabResult; simple?: boolean }) {
  const size = simple ? 'large' : 'body';
  return (
    <Card>
      <AppText size="heading" weight="bold" accessibilityRole="header">
        {lab.title}
      </AppText>
      <AppText size={size}>{labMetaOf(lab)}</AppText>
      {lab.place ? <AppText size={size}>{lab.place}</AppText> : null}
      {lab.note ? (
        <AppText size={size} color={Colors.textSecondary}>
          {lab.note}
        </AppText>
      ) : null}
    </Card>
  );
}

type DetailActionsProps = {
  canEdit: boolean;
  onEdit: () => void;
  onDelete: () => void;
};

/** Düzenle ve sil; düzenlenemeyen tahlilde yok (nedeni en üstte yazar). */
function DetailActions({ canEdit, onEdit, onDelete }: DetailActionsProps) {
  if (!canEdit) return null;
  return (
    <View style={styles.actions}>
      <SecondaryButton label="Bilgileri düzenle" icon="edit" onPress={onEdit} />
      <SecondaryButton
        label="Tahlili sil"
        icon="trash"
        variant="dangerOutline"
        onPress={onDelete}
      />
    </View>
  );
}

type PageRowProps = {
  lab: LabResult;
  file: LabFile;
  index: number;
  editable: boolean;
  busy: boolean;
  onOpen: () => void;
  onMove: (offset: -1 | 1) => void;
  onRemove: () => void;
};

/** Bir sayfa: dokununca tam ekran (PDF telefonun görüntüleyicisinde); düzenlenebiliyorsa yukarı, aşağı ve kaldır. */
function PageRow({ lab, file, index, editable, busy, onOpen, onMove, onRemove }: PageRowProps) {
  const uri = useLabFileUri(lab, file, 'thumb');
  const number = `${index + 1}. sayfa`;
  return (
    <View style={styles.pageRow}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          file.kind === 'pdf' ? `${number} (PDF), telefonda aç` : `${number}, büyüterek aç`
        }
        onPress={onOpen}
        style={styles.pageOpen}>
        <LabPageThumb uri={uri} isPdf={file.kind === 'pdf'} name={file.displayName} size={96} />
        <AppText weight="semibold" style={styles.pageLabel}>
          {number}
        </AppText>
      </Pressable>
      {editable && (
        <View style={styles.pageTools}>
          <IconButton
            icon="arrowUp"
            accessibilityLabel={`${number}: yukarı taşı`}
            disabled={busy || index === 0}
            onPress={() => onMove(-1)}
          />
          <IconButton
            icon="arrowDown"
            accessibilityLabel={`${number}: aşağı taşı`}
            disabled={busy || index === lab.files.length - 1}
            onPress={() => onMove(1)}
          />
          <IconButton
            icon="trash"
            accessibilityLabel={`${number}: kaldır`}
            color={Colors.danger}
            disabled={busy}
            onPress={onRemove}
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { gap: Spacing.screen, paddingHorizontal: Spacing.screen, paddingTop: Spacing.two },
  actions: { gap: Spacing.three },
  pageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.two,
    borderRadius: Radius.card,
    backgroundColor: Colors.card,
  },
  pageOpen: {
    flex: 1,
    minHeight: 96,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  pageLabel: { flex: 1 },
  pageTools: { flexDirection: 'row', gap: Spacing.one },
});
