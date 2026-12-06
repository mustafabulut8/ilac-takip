import { useState } from 'react';

import { ConfirmDialog } from './confirm-dialog';
import { SecondaryButton } from './secondary-button';

/** "Bu dozu atla": onay penceresinden sonra atlar (ADR-032). Gerekçe sorulmaz. */
export function SkipDoseButton({ onSkip }: { onSkip: () => Promise<unknown> }) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <SecondaryButton
        label="Bu dozu atla"
        icon="forward"
        variant="neutral"
        onPress={() => setAsking(true)}
      />
      <ConfirmDialog
        visible={asking}
        icon="forward"
        title="Bu dozu atlamak istiyor musunuz?"
        message="Atlanan doz geçmişte 'Atlandı' görünür."
        confirmLabel="Evet, atla"
        onConfirm={() => {
          setAsking(false);
          void onSkip();
        }}
        onCancel={() => setAsking(false)}
      />
    </>
  );
}

type UndoDoseButtonProps = {
  onUndo: () => Promise<unknown>;
  /** Onaydan hemen sonraki 10 saniye: soru sorulmaz. */
  quick?: boolean;
  /** Atlanan doz için "Atlamayı geri al". */
  skipped?: boolean;
};

/**
 * "Geri al" (ADR-030). Onaydan sonraki 10 saniyede doğrudan geri alır; sonra, gün içinde,
 * onay penceresi sorar.
 */
export function UndoDoseButton({ onUndo, quick = false, skipped = false }: UndoDoseButtonProps) {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <SecondaryButton
        label={skipped ? 'Atlamayı geri al' : 'Geri al'}
        icon="back"
        onPress={() => (quick ? void onUndo() : setAsking(true))}
      />
      <ConfirmDialog
        visible={asking}
        icon="back"
        title={
          skipped
            ? 'Atlamayı geri almak istiyor musunuz?'
            : 'Bu dozu alınmadı olarak işaretlemek istiyor musunuz?'
        }
        message="Doz yeniden bekleyen dozlar arasına döner."
        confirmLabel="Evet, geri al"
        onConfirm={() => {
          setAsking(false);
          void onUndo();
        }}
        onCancel={() => setAsking(false)}
      />
    </>
  );
}
