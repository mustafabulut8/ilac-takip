import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';

import { userMessageOf } from '@/errors';
import type { ArchivedMedication, DoseLog, Medication, NewMedication } from '@/models';
import {
  doseService as defaultDoseService,
  medicationService as defaultMedicationService,
  type DoseService,
  type DoseState,
  type MedicationChanges,
  type MedicationService,
  syncService,
  type SyncService,
} from '@/services';
import { logger } from '@/utils/logger';

/**
 * Sağlayıcının servislerden kullandığı metotlar. Somut sınıf değil bu metotlar beklenir;
 * böylece testte tip zorlaması olmadan sahte nesne verilebilir.
 */
export type MedicationsServices = {
  medications: Pick<MedicationService, 'load' | 'add' | 'update' | 'remove' | 'loadArchived'>;
  doses: Pick<DoseService, 'confirmDose' | 'skipDose' | 'undoDose'>;
  /** Eşitleme telefondaki listeyi değiştirince (aile ekledi, düzeltti, sildi) haber verir. */
  changes?: Pick<SyncService, 'subscribe'>;
};

type MedicationsContextValue = {
  isLoaded: boolean;
  medications: Medication[];
  doseLogs: DoseLog[];
  /** Silinmiş ilaçlar; yalnızca Geçmiş kullanır (ADR-036). */
  archived: ArchivedMedication[];
  addMedication: (input: NewMedication) => Promise<void>;
  updateMedication: (id: string, changes: MedicationChanges) => Promise<void>;
  removeMedication: (id: string) => Promise<void>;
  confirmDose: (medicationId: string, date: string, time: string) => Promise<void>;
  /** "Bu dozu atla" (ADR-032). */
  skipDose: (medicationId: string, date: string, time: string) => Promise<void>;
  /** "Geri al": kayıt silinir, alınmış dozun stoğu geri eklenir (ADR-030). */
  undoDose: (logId: string) => Promise<void>;
  /** Ana ekranda kısa süre gösterilen mesaj. */
  notice: string | null;
  clearNotice: () => void;
  /** Kayıtlı veri okunurken çıkan sorunlar; ana ekranda uyarı olarak gösterilir. */
  storageWarnings: string[];
};

const MedicationsContext = createContext<MedicationsContextValue | null>(null);

const DEFAULT_SERVICES: MedicationsServices = {
  medications: defaultMedicationService,
  doses: defaultDoseService,
  changes: syncService,
};

/**
 * Uygulama verisinin React durumu. İş kuralı burada değil servislerdedir;
 * bu bileşen yalnızca servisleri çağırıp sonucu duruma yazar.
 */
export function MedicationsProvider({
  children,
  services = DEFAULT_SERVICES,
}: {
  children: ReactNode;
  services?: MedicationsServices;
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [medications, setMedications] = useState<Medication[]>([]);
  const [doseLogs, setDoseLogs] = useState<DoseLog[]>([]);
  const [archived, setArchived] = useState<ArchivedMedication[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [storageWarnings, setStorageWarnings] = useState<string[]>([]);

  useEffect(() => {
    services.medications
      .load()
      .then((data) => {
        setMedications(data.medications);
        setDoseLogs(data.doseLogs);
        setArchived(data.archived);
        setStorageWarnings(data.warnings);
      })
      .catch((error) => {
        // Sessizce boş liste gösterilmez; kullanıcı verinin okunamadığını öğrenir.
        logger.error('Kayıtlı veriler okunamadı:', error);
        setStorageWarnings([
          userMessageOf(error, 'Kayıtlı veriler okunamadı. Lütfen uygulamayı yeniden açın.'),
        ]);
      })
      .finally(() => setIsLoaded(true));
  }, [services]);

  // Eşitleme bir ilacı silmiş olabilir (aile sildi); arşiv de yenilenir.
  useEffect(
    () =>
      services.changes?.subscribe((list) => {
        setMedications(list);
        void services.medications.loadArchived().then(setArchived);
      }),
    [services],
  );

  const addMedication = async (input: NewMedication) => {
    const result = await services.medications.add(medications, input);
    setMedications(result.medications);
    setNotice(result.notice);
  };

  const updateMedication = async (id: string, changes: MedicationChanges) => {
    const result = await services.medications.update(medications, id, changes);
    setMedications(result.medications);
    setNotice(result.notice);
  };

  const removeMedication = async (id: string) => {
    const result = await services.medications.remove(medications, id);
    setMedications(result.medications);
    setNotice(result.notice);
    setArchived(await services.medications.loadArchived());
  };

  /** Doz kararının sonucunu duruma yazar; karar yazılmadıysa (`null`) durum değişmez. */
  const apply = (next: DoseState | null) => {
    if (!next) return;
    setDoseLogs(next.doseLogs);
    setMedications(next.medications);
  };

  const confirmDose = async (medicationId: string, date: string, time: string) =>
    apply(await services.doses.confirmDose({ medications, doseLogs }, medicationId, date, time));

  const skipDose = async (medicationId: string, date: string, time: string) =>
    apply(await services.doses.skipDose({ medications, doseLogs }, medicationId, date, time));

  const undoDose = async (logId: string) =>
    apply(await services.doses.undoDose({ medications, doseLogs }, logId));

  return (
    <MedicationsContext.Provider
      value={{
        isLoaded,
        medications,
        doseLogs,
        archived,
        addMedication,
        updateMedication,
        removeMedication,
        confirmDose,
        skipDose,
        undoDose,
        notice,
        clearNotice: () => setNotice(null),
        storageWarnings,
      }}>
      {children}
    </MedicationsContext.Provider>
  );
}

export function useMedications() {
  const value = useContext(MedicationsContext);
  if (!value) {
    throw new Error('useMedications, MedicationsProvider içinde kullanılmalıdır.');
  }
  return value;
}
