import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';

import { userMessageOf } from '@/errors';
import type { LabFile, LabResult, LabResultDraft } from '@/models';
import {
  labFileLocator,
  labResultService,
  labShareService,
  labSync,
  type LabFileLocator,
  type LabResultService,
  type LabShareService,
  type LabSource,
  type LabSync,
} from '@/services';
import { logger } from '@/utils/logger';

/** Sağlayıcının kullandığı servis metotları; testte sahtesi verilir. */
export type LabResultsServices = {
  labs: Pick<
    LabResultService,
    'load' | 'add' | 'update' | 'addFiles' | 'removeFile' | 'moveFile' | 'remove'
  >;
  locator: Pick<LabFileLocator, 'uriOf'>;
  sharing: Pick<LabShareService, 'open' | 'sharePage' | 'share'>;
  /** Eşitlemenin telefona uyguladığı değişiklikler (aileden gelen tahlil); aile tarafında yok. */
  changes?: Pick<LabSync, 'subscribe'>;
  /** Sunucuya henüz gitmemiş tahliller ("Gönderilmedi" işareti); aile tarafında yok. */
  pending?: Pick<LabSync, 'pendingIds' | 'subscribePending'>;
  /** Tahlili bu kişi değiştirebilir mi? Aile yalnızca kendi eklediğini (ADR-041). */
  canEdit?: (lab: LabResult) => boolean;
};

type LabResultsContextValue = {
  isLoaded: boolean;
  labs: LabResult[];
  /** Okuma sorunları; Tahlillerim ekranında uyarı olarak gösterilir. */
  warnings: string[];
  /** Kuyrukta bekleyen tahlillerin kimlikleri; kartta "Gönderilmedi" yazar. */
  unsent: ReadonlySet<string>;
  add: (draft: LabResultDraft, sources: LabSource[]) => Promise<LabResult>;
  update: (id: string, draft: LabResultDraft) => Promise<void>;
  addFiles: (id: string, sources: LabSource[]) => Promise<void>;
  removeFile: (id: string, fileId: string) => Promise<void>;
  moveFile: (id: string, fileId: string, offset: -1 | 1) => Promise<void>;
  remove: (id: string) => Promise<void>;
  canEdit: (lab: LabResult) => boolean;
  uriOf: (lab: LabResult, file: LabFile, which: 'page' | 'thumb') => Promise<string | null>;
  /** Sayfayı telefonun görüntüleyicisinde açar (PDF; 8. karar). */
  openFile: (lab: LabResult, file: LabFile) => Promise<void>;
  shareFile: (lab: LabResult, file: LabFile) => Promise<void>;
  /** Tahlilin tamamını paylaşır (tek dosya ya da fotoğraflardan tek PDF). */
  share: (lab: LabResult) => Promise<void>;
};

const LabResultsContext = createContext<LabResultsContextValue | null>(null);

const DEFAULT_SERVICES: LabResultsServices = {
  labs: labResultService,
  locator: labFileLocator,
  sharing: labShareService,
  changes: labSync,
  pending: labSync,
};

const NONE: ReadonlySet<string> = new Set();

const everyone = () => true;

/**
 * Tahlillerin React durumu (ADR-041). İş kuralı servistedir; burada yalnızca servis
 * çağrılıp sonuç duruma yazılır. Art arda değişiklikler en son listeyle çalışsın diye liste
 * ayrıca `ref`'te tutulur.
 */
export function LabResultsProvider({
  children,
  services = DEFAULT_SERVICES,
  canEdit,
}: {
  children: ReactNode;
  services?: LabResultsServices;
  /**
   * Servislerden ayrı verilen düzenleme kuralı: internet durumu gibi sık değişen bilgiye
   * bağlıdır ve değişince tahliller yeniden okunmamalıdır (aile; ADR-041).
   */
  canEdit?: (lab: LabResult) => boolean;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [labs, setLabsState] = useState<LabResult[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [unsent, setUnsent] = useState<ReadonlySet<string>>(NONE);
  const latest = useRef<LabResult[]>([]);

  const setLabs = (next: LabResult[]) => {
    latest.current = next;
    setLabsState(next);
  };

  useEffect(() => {
    services.labs
      .load()
      .then((loaded) => {
        latest.current = loaded.items;
        setLabsState(loaded.items);
        setWarnings(loaded.warnings);
      })
      .catch((error) => {
        logger.error('Tahliller okunamadı:', error);
        setWarnings([userMessageOf(error, 'Tahlilleriniz okunamadı. Lütfen yeniden açın.')]);
      })
      .finally(() => setIsLoaded(true));
  }, [services]);

  useEffect(() => services.changes?.subscribe(setLabs), [services]);

  useEffect(() => {
    const pending = services.pending;
    if (!pending) return;
    pending
      .pendingIds()
      .then(setUnsent)
      .catch((error) => logger.warn('Gönderilmemiş tahliller okunamadı:', error));
    return pending.subscribePending(setUnsent);
  }, [services]);

  const add = async (draft: LabResultDraft, sources: LabSource[]) => {
    const result = await services.labs.add(latest.current, draft, sources);
    setLabs(result.labs);
    return result.lab;
  };

  const pageUri = (lab: LabResult, file: LabFile) => services.locator.uriOf(lab, file, 'page');

  return (
    <LabResultsContext.Provider
      value={{
        isLoaded,
        labs,
        warnings,
        unsent,
        add,
        update: async (id, draft) => setLabs(await services.labs.update(latest.current, id, draft)),
        addFiles: async (id, sources) =>
          setLabs(await services.labs.addFiles(latest.current, id, sources)),
        removeFile: async (id, fileId) =>
          setLabs(await services.labs.removeFile(latest.current, id, fileId)),
        moveFile: async (id, fileId, offset) =>
          setLabs(await services.labs.moveFile(latest.current, id, fileId, offset)),
        remove: async (id) => setLabs(await services.labs.remove(latest.current, id)),
        canEdit: canEdit ?? services.canEdit ?? everyone,
        uriOf: (lab, file, which) => services.locator.uriOf(lab, file, which),
        openFile: async (lab, file) => services.sharing.open(lab, file, await pageUri(lab, file)),
        shareFile: async (lab, file) =>
          services.sharing.sharePage(lab, file, await pageUri(lab, file)),
        share: async (lab) =>
          services.sharing.share(
            lab,
            await Promise.all(lab.files.map((file) => pageUri(lab, file))),
          ),
      }}>
      {children}
    </LabResultsContext.Provider>
  );
}

export function useLabResults() {
  const value = useContext(LabResultsContext);
  if (!value) throw new Error('useLabResults, LabResultsProvider içinde kullanılmalıdır.');
  return value;
}
