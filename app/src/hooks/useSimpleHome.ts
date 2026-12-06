import { useState } from 'react';

import type { Dose } from '@/models';
import { doseCalculator } from '@/services';
import { addDays, atTime, parseDate } from '@/utils/date';

import { useConfirmDose } from './useConfirmDose';
import { useMedications } from './useMedications';
import { useNow } from './useNow';
import { useUndoWindow } from './useUndoWindow';

/** Dozun kendi günündeki saati (ms). */
function momentOf(dose: Dose, now: Date) {
  return atTime(parseDate(dose.date) ?? now, dose.time).getTime();
}

/** 10 saniyeden sonra geri alma: dozun kendi gününde ve sıradaki dozun saati gelene kadar. */
function canStillUndo(last: Dose, focus: Dose | undefined, now: Date) {
  if (!doseCalculator.canUndo(last.date, now)) return false;
  return !focus || momentOf(focus, now) > now.getTime();
}

/**
 * Sade mod ana ekranı: gösterilecek tek doz, günün ilerlemesi, yarının ilk dozu ve doz
 * kararları (onay, atlama, geri alma, çok erken sorusu).
 */
export function useSimpleHome() {
  const { isLoaded, medications, doseLogs } = useMedications();
  const now = useNow();
  const actions = useConfirmDose();
  const quickUndo = useUndoWindow();
  /** Son onaylanan doz; sıradaki dozun saatine kadar geri alınabilir. */
  const [last, setLast] = useState<Dose | null>(null);
  const [askingVeryEarly, setAskingVeryEarly] = useState(false);

  const today = doseCalculator.getTodayDoses(medications, doseLogs, now);
  const progress = doseCalculator.progressOf(today);
  // Dünün hâlâ alınabilen dozu (ör. 23:50 dozu 00:10'da) da gösterilebilir.
  const focus = doseCalculator.focusDose(
    doseCalculator.getVisibleDoses(medications, doseLogs, now),
    now,
  );
  const lateMinutes = focus ? Math.floor((now.getTime() - momentOf(focus, now)) / 60000) : 0;
  const tomorrow = doseCalculator
    .getDosesOn(addDays(now, 1), medications, doseLogs, now)
    .find((dose) => dose.status !== 'alindi');

  /** Gösterilen dozu kaydeder. Hızlı çift dokunuş stoğu iki kez düşürmez. */
  const save = async () => {
    setAskingVeryEarly(false);
    if (!focus) return;
    if (await actions.confirm(focus.medication.id, focus.date, focus.time)) {
      setLast(focus);
      quickUndo.start();
    }
  };

  /** Saatinden 2 saatten önceyse önce sorulur (ADR-030). */
  const confirmFocus = async () => {
    if (focus && actions.isVeryEarly(focus.date, focus.time, now)) setAskingVeryEarly(true);
    else await save();
  };

  const undoLast = async () => {
    if (last && (await actions.undo(last.medication.id, last.date, last.time))) {
      setLast(null);
      quickUndo.close();
    }
  };

  // Geri alma, sıradaki dozun saati gelene kadar ve yalnızca dozun kendi gününde.
  const canUndoLast = !!last && (quickUndo.open || canStillUndo(last, focus, now));

  return {
    isLoaded,
    now,
    hasMedications: medications.length > 0,
    focus,
    /** Gösterilen dozun saatinden bu yana geçen dakika; saati gelmediyse 0 veya eksi. */
    lateMinutes,
    progress,
    /** Bugün planlanan dozların hepsi alındı mı? */
    allTaken: progress.total > 0 && progress.taken === progress.total,
    tomorrowFirstTime: tomorrow?.time ?? null,
    /** Son onaylanan ilacın adı; onay mesajında gösterilir. */
    lastTaken: last?.medication.name ?? null,
    error: actions.error,
    confirmFocus,
    /** Çok erken onay sorusu açık mı; "Evet" kaydeder, "Hayır" kapatır. */
    askingVeryEarly,
    confirmVeryEarly: save,
    cancelVeryEarly: () => setAskingVeryEarly(false),
    skipFocus: async () => {
      if (focus) await actions.skip(focus.medication.id, focus.date, focus.time);
    },
    canUndoLast,
    /** Onaydan sonraki 10 saniye: "Geri al" soru sormaz. */
    quickUndo: quickUndo.open,
    undoLast,
  };
}
