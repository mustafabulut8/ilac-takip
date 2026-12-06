import type { LabShareMode } from '@/utils/lab-share';

import { AppText } from '../app-text';
import { SecondaryButton } from '../secondary-button';
import { Colors } from '@/constants/theme';

type LabShareButtonProps = {
  mode: LabShareMode | null;
  busy: boolean;
  onShare: () => void;
};

/**
 * Tahlilin tamamını paylaşma (ADR-041): tek dosya kendisi, fotoğraflar tek PDF. PDF karışık
 * tahlilde sayfalar tam ekrandan tek tek paylaşılır.
 */
export function LabShareButton({ mode, busy, onShare }: LabShareButtonProps) {
  if (!mode) return null;
  if (mode === 'pages') {
    return (
      <AppText color={Colors.textSecondary}>
        Bu tahlilin sayfalarını tek tek paylaşabilirsiniz.
      </AppText>
    );
  }
  return (
    <SecondaryButton
      label={busy ? 'Hazırlanıyor…' : 'Paylaş'}
      icon="share"
      disabled={busy}
      onPress={onShare}
    />
  );
}
