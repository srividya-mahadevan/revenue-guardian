export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      accounts: {
        Row: {
          arr_usd: number
          cohort: string
          created_at: string
          csm: string | null
          health_score: number
          id: string
          industry: string | null
          is_demo: boolean
          name: string
        }
        Insert: {
          arr_usd?: number
          cohort?: string
          created_at?: string
          csm?: string | null
          health_score?: number
          id: string
          industry?: string | null
          is_demo?: boolean
          name: string
        }
        Update: {
          arr_usd?: number
          cohort?: string
          created_at?: string
          csm?: string | null
          health_score?: number
          id?: string
          industry?: string | null
          is_demo?: boolean
          name?: string
        }
        Relationships: []
      }
      attribution_metrics: {
        Row: {
          computed_at: string
          control_arr_usd: number
          control_recovery_rate: number
          id: string
          incremental_arr_usd: number
          is_demo: boolean
          period_label: string
          treatment_arr_usd: number
          treatment_recovery_rate: number
        }
        Insert: {
          computed_at?: string
          control_arr_usd: number
          control_recovery_rate: number
          id: string
          incremental_arr_usd: number
          is_demo?: boolean
          period_label: string
          treatment_arr_usd: number
          treatment_recovery_rate: number
        }
        Update: {
          computed_at?: string
          control_arr_usd?: number
          control_recovery_rate?: number
          id?: string
          incremental_arr_usd?: number
          is_demo?: boolean
          period_label?: string
          treatment_arr_usd?: number
          treatment_recovery_rate?: number
        }
        Relationships: []
      }
      email_send_log: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          message_id: string | null
          metadata: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email: string
          status: string
          template_name: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          message_id?: string | null
          metadata?: Json | null
          recipient_email?: string
          status?: string
          template_name?: string
        }
        Relationships: []
      }
      email_send_state: {
        Row: {
          auth_email_ttl_minutes: number
          batch_size: number
          id: number
          retry_after_until: string | null
          send_delay_ms: number
          transactional_email_ttl_minutes: number
          updated_at: string
        }
        Insert: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Update: {
          auth_email_ttl_minutes?: number
          batch_size?: number
          id?: number
          retry_after_until?: string | null
          send_delay_ms?: number
          transactional_email_ttl_minutes?: number
          updated_at?: string
        }
        Relationships: []
      }
      email_unsubscribe_tokens: {
        Row: {
          created_at: string
          email: string
          id: string
          token: string
          used_at: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          token: string
          used_at?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          token?: string
          used_at?: string | null
        }
        Relationships: []
      }
      playbooks: {
        Row: {
          active: boolean
          channel: string
          created_at: string
          default_bounty_pct: number
          description: string | null
          id: string
          is_demo: boolean
          name: string
          trigger_type: string
        }
        Insert: {
          active?: boolean
          channel: string
          created_at?: string
          default_bounty_pct?: number
          description?: string | null
          id: string
          is_demo?: boolean
          name: string
          trigger_type: string
        }
        Update: {
          active?: boolean
          channel?: string
          created_at?: string
          default_bounty_pct?: number
          description?: string | null
          id?: string
          is_demo?: boolean
          name?: string
          trigger_type?: string
        }
        Relationships: []
      }
      recovery_actions: {
        Row: {
          account_id: string
          bounty_amount_usd: number
          bounty_pct: number
          completed_at: string | null
          created_at: string
          id: string
          is_demo: boolean
          playbook_id: string | null
          recovered: boolean
          signal_id: string
          status: string
        }
        Insert: {
          account_id: string
          bounty_amount_usd?: number
          bounty_pct?: number
          completed_at?: string | null
          created_at?: string
          id: string
          is_demo?: boolean
          playbook_id?: string | null
          recovered?: boolean
          signal_id: string
          status?: string
        }
        Update: {
          account_id?: string
          bounty_amount_usd?: number
          bounty_pct?: number
          completed_at?: string | null
          created_at?: string
          id?: string
          is_demo?: boolean
          playbook_id?: string | null
          recovered?: boolean
          signal_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "recovery_actions_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recovery_actions_playbook_id_fkey"
            columns: ["playbook_id"]
            isOneToOne: false
            referencedRelation: "playbooks"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "recovery_actions_signal_id_fkey"
            columns: ["signal_id"]
            isOneToOne: false
            referencedRelation: "signals"
            referencedColumns: ["id"]
          },
        ]
      }
      sent_log: {
        Row: {
          channel: string
          event: string
          id: string
          is_demo: boolean
          occurred_at: string
          recovery_action_id: string
        }
        Insert: {
          channel: string
          event: string
          id: string
          is_demo?: boolean
          occurred_at?: string
          recovery_action_id: string
        }
        Update: {
          channel?: string
          event?: string
          id?: string
          is_demo?: boolean
          occurred_at?: string
          recovery_action_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "sent_log_recovery_action_id_fkey"
            columns: ["recovery_action_id"]
            isOneToOne: false
            referencedRelation: "recovery_actions"
            referencedColumns: ["id"]
          },
        ]
      }
      signals: {
        Row: {
          account_domain: string | null
          account_id: string
          arr_at_stake: number
          confidence: number | null
          description: string
          detected_at: string
          draft_body: string | null
          draft_subject: string | null
          evidence: Json | null
          id: string
          is_demo: boolean
          neglect_timeline: Json | null
          reasoning: Json | null
          recommended_channel: string | null
          recommended_playbook: string | null
          resolved: boolean
          self_heal_action: string | null
          severity: string
          signal_type: string
          urgency_score: number
        }
        Insert: {
          account_domain?: string | null
          account_id: string
          arr_at_stake?: number
          confidence?: number | null
          description: string
          detected_at?: string
          draft_body?: string | null
          draft_subject?: string | null
          evidence?: Json | null
          id: string
          is_demo?: boolean
          neglect_timeline?: Json | null
          reasoning?: Json | null
          recommended_channel?: string | null
          recommended_playbook?: string | null
          resolved?: boolean
          self_heal_action?: string | null
          severity: string
          signal_type: string
          urgency_score?: number
        }
        Update: {
          account_domain?: string | null
          account_id?: string
          arr_at_stake?: number
          confidence?: number | null
          description?: string
          detected_at?: string
          draft_body?: string | null
          draft_subject?: string | null
          evidence?: Json | null
          id?: string
          is_demo?: boolean
          neglect_timeline?: Json | null
          reasoning?: Json | null
          recommended_channel?: string | null
          recommended_playbook?: string | null
          resolved?: boolean
          self_heal_action?: string | null
          severity?: string
          signal_type?: string
          urgency_score?: number
        }
        Relationships: [
          {
            foreignKeyName: "signals_account_id_fkey"
            columns: ["account_id"]
            isOneToOne: false
            referencedRelation: "accounts"
            referencedColumns: ["id"]
          },
        ]
      }
      suppressed_emails: {
        Row: {
          created_at: string
          email: string
          id: string
          metadata: Json | null
          reason: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          metadata?: Json | null
          reason: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          metadata?: Json | null
          reason?: string
        }
        Relationships: []
      }
      waitlist: {
        Row: {
          created_at: string
          email: string
          id: string
          source: string | null
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
          source?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          source?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delete_email: {
        Args: { message_id: number; queue_name: string }
        Returns: boolean
      }
      email_queue_dispatch: { Args: never; Returns: undefined }
      enqueue_email: {
        Args: { payload: Json; queue_name: string }
        Returns: number
      }
      move_to_dlq: {
        Args: {
          dlq_name: string
          message_id: number
          payload: Json
          source_queue: string
        }
        Returns: number
      }
      read_email_batch: {
        Args: { batch_size: number; queue_name: string; vt: number }
        Returns: {
          message: Json
          msg_id: number
          read_ct: number
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
