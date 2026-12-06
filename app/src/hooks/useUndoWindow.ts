import { useEffect, useRef, useState } from 'react';

/** "Geri al" düğmesinin soru sormadan göründüğü süre (ADR-030). */
const QUICK_UNDO_MS = 10_000;

/** Onaydan sonra kısa süre açık kalan pencere; süre bitince kendiliğinden kapanır. */
export function useUndoWindow(durationMs = QUICK_UNDO_MS) {
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clear = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  useEffect(() => clear, []);

  return {
    open,
    start: () => {
      clear();
      setOpen(true);
      timer.current = setTimeout(() => setOpen(false), durationMs);
    },
    close: () => {
      clear();
      setOpen(false);
    },
  };
}
