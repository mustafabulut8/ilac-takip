import type { SupabaseClient } from '@supabase/supabase-js';

import { StorageError } from '@/errors';
import type { FamilyAlertNotice } from '@/models';
import type { Database } from '@/types/database';
import { parseFamilyAlertRow } from '@/validation/family-alert-rows';

import type { FamilyAlertsApi } from '../remote-ports';

type Db = Pick<SupabaseClient<Database>, 'from' | 'channel' | 'removeChannel'>;

let channelCount = 0;

/**
 * Aile uyarıları (Adapter): `alert_deliveries` (panel teslimatı) ve iç içe `family_alerts`,
 * `notification_preferences`. RLS: aile üyesi yalnızca kendi teslimatlarını görür ve
 * yalnızca "Gördüm"ü değiştirir; tercihini yalnızca kendisi okur ve yazar.
 */
export class SupabaseFamilyAlerts implements FamilyAlertsApi {
  private readonly db: Db;

  constructor(db: Db) {
    this.db = db;
  }

  async unseenSince(since: string): Promise<FamilyAlertNotice[]> {
    const { data, error } = await this.db
      .from('alert_deliveries')
      .select(
        'id, sent_at, family_alerts (patient_id, dose_id, medication_name, kind, scheduled_at, taken_at)',
      )
      .eq('channel', 'panel')
      .is('seen_at', null)
      .gte('sent_at', since);
    if (error) throw this.failure('Uyarılar okunamadı', error);
    return (data ?? []).flatMap((row) => parseFamilyAlertRow(row) ?? []);
  }

  async markSeen(deliveryId: string, seenAt: string) {
    const { error } = await this.db
      .from('alert_deliveries')
      .update({ seen_at: seenAt })
      .eq('id', deliveryId);
    if (error) throw this.failure('Uyarı işaretlenemedi', error);
  }

  async emailAlerts(userId: string) {
    const { data, error } = await this.db
      .from('notification_preferences')
      .select('email_alerts')
      .eq('user_id', userId)
      .maybeSingle();
    if (error) throw this.failure('Bildirim tercihi okunamadı', error);
    return data?.email_alerts ?? null;
  }

  async setEmailAlerts(userId: string, enabled: boolean) {
    const { error } = await this.db
      .from('notification_preferences')
      .upsert({ user_id: userId, email_alerts: enabled });
    if (error) throw this.failure('Bildirim tercihi kaydedilemedi', error);
  }

  /** Bu aile üyesine yeni uyarı düşünce haber verir (Realtime; RLS burada da geçerli). */
  subscribe(caregiverId: string, onChange: () => void) {
    const channel = this.db
      .channel(`alert-deliveries-${caregiverId}-${(channelCount += 1)}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'alert_deliveries',
          filter: `caregiver_id=eq.${caregiverId}`,
        },
        onChange,
      )
      .subscribe();
    return () => {
      void this.db.removeChannel(channel);
    };
  }

  private failure(message: string, cause: { message: string }) {
    return new StorageError(`${message}: ${cause.message}`, 'Uyarılar alınamadı.');
  }
}
