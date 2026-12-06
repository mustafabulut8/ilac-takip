import { LabAddScreen } from '@/components/labs/lab-add-screen';
import { OWN_LAB_ROUTES } from '@/components/labs/lab-routes';
import { useAuth } from '@/hooks/useAuth';

/** Tahlil ekle; sade modda yalnızca fotoğraf (ADR-041). */
export default function AddLabScreen() {
  const { profile } = useAuth();
  return <LabAddScreen routes={OWN_LAB_ROUTES} simple={profile?.role === 'sade'} />;
}
