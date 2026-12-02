import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { DoseDone } from '@/components/dose-done';
import { DosePrompt } from '@/components/dose-prompt';
import { NotFoundMessage } from '@/components/not-found-message';
import { VeryEarlyPrompt } from '@/components/very-early-prompt';
import { useDose } from '@/hooks/useDose';
import { useSnooze } from '@/hooks/useSnooze';
import { useUndoWindow } from '@/hooks/useUndoWindow';
import { formatDate } from '@/utils/date';

function goHome() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/**
 * Tam ekran ilaç zamanı: onaydan önce DosePrompt, sonra DoseDone. Saatinden 2 saatten önce
 * basılırsa önce soru sorulur; onaydan sonra 10 saniye soru sormadan "Geri al" (ADR-030).
 */
export default function TakeDoseScreen() {
  const {
    id,
    time,
    date = formatDate(new Date()),
  } = useLocalSearchParams<{
    id: string;
    time: string;
    date?: string;
  }>();
  const dose = useDose(id, date, time);
  const { isSnoozed, error: snoozeError, snooze } = useSnooze();
  const [justConfirmed, setJustConfirmed] = useState(false);
  const [askingVeryEarly, setAskingVeryEarly] = useState(false);
  const quickUndo = useUndoWindow();
  const { isLoaded, medication, now } = dose;

  if (!isLoaded) return null;
  if (!medication || !time) return <NotFoundMessage />;

  const save = async () => {
    setAskingVeryEarly(false);
    if (await dose.confirm()) {
      setJustConfirmed(true);
      quickUndo.start();
    }
  };
  const confirm = () => (dose.isVeryEarly ? setAskingVeryEarly(true) : save());
  const undo = async () => {
    if (await dose.undo()) goHome();
  };

  if (askingVeryEarly) return <VeryEarlyPrompt time={time} onYes={save} onNo={goHome} />;
  if (dose.isTaken) {
    return (
      <DoseDone
        medication={medication}
        takenAt={dose.takenAt}
        justConfirmed={justConfirmed}
        nextDose={dose.nextDose}
        onHome={goHome}
        skipped={dose.isSkipped}
        canUndo={dose.canUndo || quickUndo.open}
        quickUndo={quickUndo.open}
        onUndo={undo}
      />
    );
  }
  return (
    <DosePrompt
      medication={medication}
      date={date}
      time={time}
      now={now}
      error={dose.error ?? snoozeError}
      isSnoozed={isSnoozed}
      onConfirm={confirm}
      onSnooze={() => snooze(medication, date, time)}
      onSkip={dose.skip}
      onClose={goHome}
    />
  );
}
