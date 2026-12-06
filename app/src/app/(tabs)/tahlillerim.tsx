import { router } from 'expo-router';

import { LabLibraryView } from '@/components/labs/lab-library-view';
import { OWN_LAB_ROUTES } from '@/components/labs/lab-routes';
import { TabScreen } from '@/components/tab-screen';

/** Standart mod: dördüncü sekme Tahlillerim (ADR-041, ADR-007). */
export default function LabsTab() {
  return (
    <TabScreen title="Tahlillerim">
      <LabLibraryView
        onAdd={() => router.push(OWN_LAB_ROUTES.add)}
        onOpen={(lab) => router.push(OWN_LAB_ROUTES.detail(lab.id))}
      />
    </TabScreen>
  );
}
