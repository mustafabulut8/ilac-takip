import { useEffect, useState } from 'react';

import type { LabFile, LabResult } from '@/models';
import { logger } from '@/utils/logger';

import { useLabResults } from './useLabResults';

/** Sayfanın veya küçük resmin gösterilecek adresi; bulunamazsa null (ikon gösterilir). */
export function useLabFileUri(
  lab: LabResult | undefined,
  file: LabFile | undefined,
  which: 'page' | 'thumb',
): string | null {
  const { uriOf } = useLabResults();
  // Adres hangi dosya için bulunduysa onunla birlikte tutulur; dosya değişince eskisi gösterilmez.
  const key = lab && file ? `${lab.id}/${file.id}/${file.path}/${which}` : null;
  const [found, setFound] = useState<{ key: string; uri: string | null } | null>(null);

  useEffect(() => {
    if (!lab || !file || !key) return;
    let active = true;
    uriOf(lab, file, which)
      .then((uri) => active && setFound({ key, uri }))
      .catch((error) => {
        logger.warn('Tahlil dosyasının adresi alınamadı:', error);
        if (active) setFound({ key, uri: null });
      });
    return () => {
      active = false;
    };
  }, [key, lab, file, which, uriOf]);

  return found && found.key === key ? found.uri : null;
}
