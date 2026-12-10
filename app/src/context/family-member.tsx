import { type ReactNode, useMemo, useState } from 'react';

import { familyServicesFor } from '@/services';

import { CareSubjectProvider } from './care-subject';
import { MedicationsProvider } from './medications';

/**
 * Aile üyesinin yakını için ekranlar (ilaçları yönet, ekle, düzenle). Mevcut
 * `MedicationsProvider` bu kişinin sunucudaki listesiyle kurulur; hatırlatıcı boştur,
 * yani aile telefonu yakının hatırlatmalarını kurmaz.
 *
 * Ad adresteki `ad` parametresinden gelir; Expo Router düzen dosyasına odaktaki ekranın
 * parametrelerini verdiği için alt ekranlarda (tahlil detayı, ilaç düzenleme) boş gelir.
 * Bu yüzden aynı yakın için son bilinen ad korunur.
 */
export function FamilyMemberProvider({
  patientId,
  name,
  children,
}: {
  patientId: string;
  name: string;
  children: ReactNode;
}) {
  const [known, setKnown] = useState({ patientId, name });
  if (known.patientId !== patientId || (name && name !== known.name)) {
    setKnown({ patientId, name });
  }
  const shownName = known.patientId === patientId ? name || known.name : name;
  const services = useMemo(() => familyServicesFor(patientId), [patientId]);
  const subject = useMemo(() => ({ patientId, name: shownName }), [patientId, shownName]);
  return (
    <CareSubjectProvider subject={subject}>
      <MedicationsProvider services={services}>{children}</MedicationsProvider>
    </CareSubjectProvider>
  );
}
