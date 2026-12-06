import { useState } from 'react';

import { userMessageOf } from '@/errors';
import type { LabFile, LabResult } from '@/models';
import { labShareModeOf } from '@/utils/lab-share';
import { logger } from '@/utils/logger';

import { useLabResults } from './useLabResults';

/** Tahlil sayfasını telefonun görüntüleyicisinde açma ve paylaşma (ADR-041, 8. karar). */
export function useLabFileActions(id: string) {
  const results = useLabResults();
  const lab = results.labs.find((item) => item.id === id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    if (!lab || busy) return;
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (caught) {
      logger.warn('Tahlil dosyası açılamadı veya paylaşılamadı:', caught);
      setError(userMessageOf(caught, 'Dosya açılamadı. Lütfen yeniden deneyin.'));
    } finally {
      setBusy(false);
    }
  };

  const withFile = (fileId: string, action: (current: LabResult, file: LabFile) => Promise<void>) =>
    run(async () => {
      const file = lab?.files.find((item) => item.id === fileId);
      if (lab && file) await action(lab, file);
    });

  return {
    busy,
    error,
    /** `file`: dosyanın kendisi; `combined`: tek PDF; `pages`: sayfa sayfa; tahlil yoksa null. */
    shareMode: lab ? labShareModeOf(lab) : null,
    open: (fileId: string) => withFile(fileId, results.openFile),
    sharePage: (fileId: string) => withFile(fileId, results.shareFile),
    share: () => run(async () => lab && results.share(lab)),
  };
}
