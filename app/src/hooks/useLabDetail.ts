import { useState } from 'react';

import { userMessageOf, ValidationError } from '@/errors';
import { MAX_LAB_FILES } from '@/models';
import type { LabSource } from '@/services';
import { logger } from '@/utils/logger';

import { useLabResults } from './useLabResults';

/** Tahlil detayı: sayfaları sıralama ve silme, tahlili silme (ADR-041). */
export function useLabDetail(id: string) {
  const results = useLabResults();
  const lab = results.labs.find((item) => item.id === id) ?? null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<void>) => {
    if (busy) return false;
    setBusy(true);
    setError(null);
    try {
      await action();
      return true;
    } catch (caught) {
      if (!(caught instanceof ValidationError)) logger.warn('Tahlil değiştirilemedi:', caught);
      const field = caught instanceof ValidationError ? caught.fields.files : undefined;
      setError(field ?? userMessageOf(caught, 'Bir sorun oluştu. Lütfen yeniden deneyin.'));
      return false;
    } finally {
      setBusy(false);
    }
  };

  return {
    isLoaded: results.isLoaded,
    lab,
    canEdit: lab ? results.canEdit(lab) : false,
    busy,
    error,
    /** Daha kaç sayfa eklenebilir. */
    room: lab ? Math.max(MAX_LAB_FILES - lab.files.length, 0) : 0,
    addPages: (sources: LabSource[]) => run(() => results.addFiles(id, sources)),
    /** Seçici izin vermezse veya başka bir sorun olursa ekranda gösterilir. */
    showError: setError,
    moveFile: (fileId: string, offset: -1 | 1) => run(() => results.moveFile(id, fileId, offset)),
    removeFile: (fileId: string) => run(() => results.removeFile(id, fileId)),
    remove: () => run(() => results.remove(id)),
  };
}
