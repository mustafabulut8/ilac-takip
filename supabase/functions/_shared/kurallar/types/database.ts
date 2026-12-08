// Otomatik üretildi (npm run paylas); elle değiştirmeyin. Kaynak: app/src/types/database.ts
// Bu dosya `npm run tipler` ile Supabase şemasından üretilir; elle değiştirmeyin.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '14.18';
  };
  public: {
    Tables: {
      alert_deliveries: {
        Row: {
          alert_id: string;
          attempts: number;
          caregiver_id: string;
          channel: string;
          error: string | null;
          id: string;
          seen_at: string | null;
          sent_at: string;
        };
        ComputedFields: never;
        Insert: {
          alert_id: string;
          attempts?: number;
          caregiver_id: string;
          channel: string;
          error?: string | null;
          id?: string;
          seen_at?: string | null;
          sent_at?: string;
        };
        Update: {
          alert_id?: string;
          attempts?: number;
          caregiver_id?: string;
          channel?: string;
          error?: string | null;
          id?: string;
          seen_at?: string | null;
          sent_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'alert_deliveries_alert_id_fkey';
            columns: ['alert_id'];
            isOneToOne: false;
            referencedRelation: 'family_alerts';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'alert_deliveries_caregiver_id_fkey';
            columns: ['caregiver_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      care_links: {
        Row: {
          caregiver_id: string;
          created_at: string;
          id: string;
          patient_id: string;
          relation_label: string;
        };
        ComputedFields: never;
        Insert: {
          caregiver_id: string;
          created_at?: string;
          id?: string;
          patient_id: string;
          relation_label: string;
        };
        Update: {
          caregiver_id?: string;
          created_at?: string;
          id?: string;
          patient_id?: string;
          relation_label?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'care_links_caregiver_id_fkey';
            columns: ['caregiver_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'care_links_patient_id_fkey';
            columns: ['patient_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      device_status: {
        Row: {
          last_synced_at: string;
          owner_id: string;
          reminder_mode: string | null;
          reminders_until: string | null;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          last_synced_at?: string;
          owner_id: string;
          reminder_mode?: string | null;
          reminders_until?: string | null;
          updated_at?: string;
        };
        Update: {
          last_synced_at?: string;
          owner_id?: string;
          reminder_mode?: string | null;
          reminders_until?: string | null;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'device_status_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      dose_logs: {
        Row: {
          created_at: string;
          id: string;
          medication_id: string;
          owner_id: string;
          scheduled_date: string;
          scheduled_time: string;
          server_updated_at: string;
          status: string;
          taken_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id: string;
          medication_id: string;
          owner_id: string;
          scheduled_date: string;
          scheduled_time: string;
          server_updated_at?: string;
          status?: string;
          taken_at?: string | null;
        };
        Update: {
          created_at?: string;
          id?: string;
          medication_id?: string;
          owner_id?: string;
          scheduled_date?: string;
          scheduled_time?: string;
          server_updated_at?: string;
          status?: string;
          taken_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'dose_logs_medication_id_fkey';
            columns: ['medication_id'];
            isOneToOne: false;
            referencedRelation: 'medications';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'dose_logs_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      family_alerts: {
        Row: {
          created_at: string;
          dose_id: string;
          id: string;
          kind: string;
          medication_id: string;
          medication_name: string;
          patient_id: string;
          scheduled_at: string;
          taken_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          dose_id: string;
          id?: string;
          kind: string;
          medication_id: string;
          medication_name: string;
          patient_id: string;
          scheduled_at: string;
          taken_at?: string | null;
        };
        Update: {
          created_at?: string;
          dose_id?: string;
          id?: string;
          kind?: string;
          medication_id?: string;
          medication_name?: string;
          patient_id?: string;
          scheduled_at?: string;
          taken_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'family_alerts_patient_id_fkey';
            columns: ['patient_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      health_consent_events: {
        Row: {
          action: string;
          created_at: string;
          id: number;
          text_version: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          action: string;
          created_at?: string;
          id?: never;
          text_version: string;
          user_id: string;
        };
        Update: {
          action?: string;
          created_at?: string;
          id?: never;
          text_version?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'health_consent_events_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      invite_attempts: {
        Row: {
          attempted_at: string;
          id: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          attempted_at?: string;
          id?: never;
          user_id: string;
        };
        Update: {
          attempted_at?: string;
          id?: never;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'invite_attempts_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      invite_codes: {
        Row: {
          code: string;
          created_at: string;
          expires_at: string;
          id: string;
          owner_id: string;
          revoked_at: string | null;
          used_at: string | null;
          used_by: string | null;
        };
        ComputedFields: never;
        Insert: {
          code: string;
          created_at?: string;
          expires_at: string;
          id?: string;
          owner_id: string;
          revoked_at?: string | null;
          used_at?: string | null;
          used_by?: string | null;
        };
        Update: {
          code?: string;
          created_at?: string;
          expires_at?: string;
          id?: string;
          owner_id?: string;
          revoked_at?: string | null;
          used_at?: string | null;
          used_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'invite_codes_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'invite_codes_used_by_fkey';
            columns: ['used_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      lab_results: {
        Row: {
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          files: NonNullable<Json>;
          id: string;
          kinds: string[];
          note: string;
          owner_id: string;
          place: string;
          server_updated_at: string;
          taken_on: string;
          title: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          created_at: string;
          created_by?: string | null;
          deleted_at?: string | null;
          files?: NonNullable<Json>;
          id: string;
          kinds: string[];
          note?: string;
          owner_id: string;
          place?: string;
          server_updated_at?: string;
          taken_on: string;
          title: string;
          updated_at: string;
        };
        Update: {
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          files?: NonNullable<Json>;
          id?: string;
          kinds?: string[];
          note?: string;
          owner_id?: string;
          place?: string;
          server_updated_at?: string;
          taken_on?: string;
          title?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'lab_results_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'lab_results_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      medications: {
        Row: {
          amount: number;
          created_at: string;
          created_by: string | null;
          deleted_at: string | null;
          delivered_at: string | null;
          dose: string;
          duration: NonNullable<Json>;
          form: string;
          id: string;
          location: string;
          low_stock_threshold: number | null;
          marked_low: boolean;
          meal_timing: string;
          name: string;
          owner_id: string;
          past_plans: NonNullable<Json>;
          photo_path: string | null;
          reminder: string;
          schedule: NonNullable<Json>;
          server_updated_at: string;
          start_date: string;
          stock: number;
          times: string[];
          unit: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          amount: number;
          created_at: string;
          created_by?: string | null;
          deleted_at?: string | null;
          delivered_at?: string | null;
          dose: string;
          duration: NonNullable<Json>;
          form: string;
          id: string;
          location?: string;
          low_stock_threshold?: number | null;
          marked_low?: boolean;
          meal_timing: string;
          name: string;
          owner_id: string;
          past_plans?: NonNullable<Json>;
          photo_path?: string | null;
          reminder?: string;
          schedule: NonNullable<Json>;
          server_updated_at?: string;
          start_date: string;
          stock: number;
          times: string[];
          unit: string;
          updated_at: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          created_by?: string | null;
          deleted_at?: string | null;
          delivered_at?: string | null;
          dose?: string;
          duration?: NonNullable<Json>;
          form?: string;
          id?: string;
          location?: string;
          low_stock_threshold?: number | null;
          marked_low?: boolean;
          meal_timing?: string;
          name?: string;
          owner_id?: string;
          past_plans?: NonNullable<Json>;
          photo_path?: string | null;
          reminder?: string;
          schedule?: NonNullable<Json>;
          server_updated_at?: string;
          start_date?: string;
          stock?: number;
          times?: string[];
          unit?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'medications_created_by_fkey';
            columns: ['created_by'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'medications_owner_id_fkey';
            columns: ['owner_id'];
            isOneToOne: false;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      notification_preferences: {
        Row: {
          email_alerts: boolean;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          email_alerts?: boolean;
          user_id: string;
        };
        Update: {
          email_alerts?: boolean;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'notification_preferences_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'profiles';
            referencedColumns: ['id'];
          },
        ];
      };
      profiles: {
        Row: {
          ad: string;
          id: string;
          olusturma_zamani: string;
          rol: string;
          time_zone: string | null;
        };
        ComputedFields: never;
        Insert: {
          ad: string;
          id: string;
          olusturma_zamani?: string;
          rol: string;
          time_zone?: string | null;
        };
        Update: {
          ad?: string;
          id?: string;
          olusturma_zamani?: string;
          rol?: string;
          time_zone?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      create_invite_code: {
        Args: Record<PropertyKey, never>;
        Returns: {
          code: string;
          expires_at: string;
        }[];
      };
      family_alert_patients: {
        Args: Record<PropertyKey, never>;
        Returns: {
          last_synced_at: string;
          name: string;
          patient_id: string;
          since: string;
          time_zone: string;
        }[];
      };
      family_alert_recipients: {
        Args: { p_patient: string };
        Returns: {
          caregiver_id: string;
          email: string;
          email_alerts: boolean;
          emails_today: number;
          linked_at: string;
        }[];
      };
      grant_health_consent: {
        Args: { p_text_version: string };
        Returns: undefined;
      };
      mark_delivered: { Args: { p_items: Json }; Returns: number };
      record_dose: {
        Args: {
          p_amount: number;
          p_id: string;
          p_medication_id: string;
          p_scheduled_date: string;
          p_scheduled_time: string;
          p_taken_at: string;
        };
        Returns: boolean;
      };
      redeem_invite_code: {
        Args: { p_code: string; p_relation_label: string };
        Returns: {
          patient_id: string;
          patient_name: string;
          status: string;
        }[];
      };
      skip_dose: {
        Args: {
          p_id: string;
          p_medication_id: string;
          p_scheduled_date: string;
          p_scheduled_time: string;
        };
        Returns: boolean;
      };
      undo_dose: { Args: { p_amount: number; p_id: string }; Returns: boolean };
      withdraw_health_consent: {
        Args: Record<PropertyKey, never>;
        Returns: undefined;
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, 'public'>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] & DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema['Tables'] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema['Enums'] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema['CompositeTypes'] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
