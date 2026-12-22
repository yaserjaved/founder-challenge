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
      assignment_counter: {
        Row: {
          count: number
          id: number
        }
        Insert: {
          count?: number
          id?: number
        }
        Update: {
          count?: number
          id?: number
        }
        Relationships: []
      }
      covariates_legacy_v1: {
        Row: {
          age_range: string
          ai_tool_use_frequency: number
          ai_trust: number
          created_at: string
          domain_familiarity: number | null
          entrepreneurial_experience: number
          ese_score: number | null
          ese1: number | null
          ese2: number | null
          ese3: number | null
          ese4: number | null
          id: string
          participant_id: string
          prior_ai_business_use: boolean
          professional_background: string | null
        }
        Insert: {
          age_range: string
          ai_tool_use_frequency: number
          ai_trust: number
          created_at?: string
          domain_familiarity?: number | null
          entrepreneurial_experience: number
          ese_score?: number | null
          ese1?: number | null
          ese2?: number | null
          ese3?: number | null
          ese4?: number | null
          id?: string
          participant_id: string
          prior_ai_business_use: boolean
          professional_background?: string | null
        }
        Update: {
          age_range?: string
          ai_tool_use_frequency?: number
          ai_trust?: number
          created_at?: string
          domain_familiarity?: number | null
          entrepreneurial_experience?: number
          ese_score?: number | null
          ese1?: number | null
          ese2?: number | null
          ese3?: number | null
          ese4?: number | null
          id?: string
          participant_id?: string
          prior_ai_business_use?: boolean
          professional_background?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "covariates_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants_legacy_v1"
            referencedColumns: ["id"]
          },
        ]
      }
      email_signups: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      giveaway_entries: {
        Row: {
          created_at: string
          email: string
          id: string
        }
        Insert: {
          created_at?: string
          email: string
          id?: string
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
        }
        Relationships: []
      }
      participants: {
        Row: {
          age_range: string
          ai_frequency: number
          ai_helpfulness: number | null
          ai_prior_use: boolean
          ai_trust: number
          ai_trust_2: number | null
          archetype_name: string
          attention_check: number
          attention_flag: boolean
          background: string
          condition: string
          created_at: string
          dc_1: number
          dc_2: number
          dc_3: number
          decision_confidence: number
          device_type: string | null
          dim_ai_disposition: number
          dim_confidence: number
          dim_opportunity_orientation: number
          dim_uncertainty_tolerance: number
          domain_familiarity: number
          ei_1: number | null
          ei_2: number | null
          ei_3: number | null
          ese_1: number
          ese_2: number
          ese_3: number
          ese_4: number
          ese_mean: number
          eval_intensity_1: number | null
          eval_intensity_2: number | null
          eval_intensity_3: number | null
          evaluation_intensity: number | null
          experience_level: string
          ht_1: number | null
          ht_2: number | null
          human_trust: number | null
          id: string
          manipulation_check: string
          manipulation_flag: boolean
          oa_1: number
          oa_2: number
          oa_3: number
          opportunity_attractiveness: number
          perceived_uncertainty: number
          pu_1_raw: number
          pu_2_raw: number
          pu_3_raw: number
          speed_flag: boolean
          time_on_step2_seconds: number | null
          withdraw_code: string
        }
        Insert: {
          age_range: string
          ai_frequency: number
          ai_helpfulness?: number | null
          ai_prior_use: boolean
          ai_trust: number
          ai_trust_2?: number | null
          archetype_name: string
          attention_check: number
          attention_flag: boolean
          background: string
          condition: string
          created_at?: string
          dc_1: number
          dc_2: number
          dc_3: number
          decision_confidence: number
          device_type?: string | null
          dim_ai_disposition: number
          dim_confidence: number
          dim_opportunity_orientation: number
          dim_uncertainty_tolerance: number
          domain_familiarity: number
          ei_1?: number | null
          ei_2?: number | null
          ei_3?: number | null
          ese_1: number
          ese_2: number
          ese_3: number
          ese_4: number
          ese_mean: number
          eval_intensity_1?: number | null
          eval_intensity_2?: number | null
          eval_intensity_3?: number | null
          evaluation_intensity?: number | null
          experience_level: string
          ht_1?: number | null
          ht_2?: number | null
          human_trust?: number | null
          id?: string
          manipulation_check: string
          manipulation_flag: boolean
          oa_1: number
          oa_2: number
          oa_3: number
          opportunity_attractiveness: number
          perceived_uncertainty: number
          pu_1_raw: number
          pu_2_raw: number
          pu_3_raw: number
          speed_flag?: boolean
          time_on_step2_seconds?: number | null
          withdraw_code: string
        }
        Update: {
          age_range?: string
          ai_frequency?: number
          ai_helpfulness?: number | null
          ai_prior_use?: boolean
          ai_trust?: number
          ai_trust_2?: number | null
          archetype_name?: string
          attention_check?: number
          attention_flag?: boolean
          background?: string
          condition?: string
          created_at?: string
          dc_1?: number
          dc_2?: number
          dc_3?: number
          decision_confidence?: number
          device_type?: string | null
          dim_ai_disposition?: number
          dim_confidence?: number
          dim_opportunity_orientation?: number
          dim_uncertainty_tolerance?: number
          domain_familiarity?: number
          ei_1?: number | null
          ei_2?: number | null
          ei_3?: number | null
          ese_1?: number
          ese_2?: number
          ese_3?: number
          ese_4?: number
          ese_mean?: number
          eval_intensity_1?: number | null
          eval_intensity_2?: number | null
          eval_intensity_3?: number | null
          evaluation_intensity?: number | null
          experience_level?: string
          ht_1?: number | null
          ht_2?: number | null
          human_trust?: number | null
          id?: string
          manipulation_check?: string
          manipulation_flag?: boolean
          oa_1?: number
          oa_2?: number
          oa_3?: number
          opportunity_attractiveness?: number
          perceived_uncertainty?: number
          pu_1_raw?: number
          pu_2_raw?: number
          pu_3_raw?: number
          speed_flag?: boolean
          time_on_step2_seconds?: number | null
          withdraw_code?: string
        }
        Relationships: []
      }
      participants_legacy_v1: {
        Row: {
          archetype_modifier: string | null
          assigned_archetype: string | null
          completed_at: string | null
          condition: string
          consent_given: boolean
          created_at: string
          device_type: string | null
          entrepreneurial_role: string | null
          id: string
          session_id: string
          source: string | null
          started_at: string | null
          time_on_ai_panel: number | null
          time_on_brief: number | null
          total_seconds: number | null
          withdrawal_code: string
        }
        Insert: {
          archetype_modifier?: string | null
          assigned_archetype?: string | null
          completed_at?: string | null
          condition: string
          consent_given?: boolean
          created_at?: string
          device_type?: string | null
          entrepreneurial_role?: string | null
          id?: string
          session_id: string
          source?: string | null
          started_at?: string | null
          time_on_ai_panel?: number | null
          time_on_brief?: number | null
          total_seconds?: number | null
          withdrawal_code: string
        }
        Update: {
          archetype_modifier?: string | null
          assigned_archetype?: string | null
          completed_at?: string | null
          condition?: string
          consent_given?: boolean
          created_at?: string
          device_type?: string | null
          entrepreneurial_role?: string | null
          id?: string
          session_id?: string
          source?: string | null
          started_at?: string | null
          time_on_ai_panel?: number | null
          time_on_brief?: number | null
          total_seconds?: number | null
          withdrawal_code?: string
        }
        Relationships: []
      }
      quality_flags_legacy_v1: {
        Row: {
          attention_check_passed: boolean
          attention_check_response: number
          created_at: string
          id: string
          manipulation_check_passed: boolean
          manipulation_check_response: string
          participant_id: string
          speed_flag: boolean
        }
        Insert: {
          attention_check_passed: boolean
          attention_check_response: number
          created_at?: string
          id?: string
          manipulation_check_passed: boolean
          manipulation_check_response: string
          participant_id: string
          speed_flag?: boolean
        }
        Update: {
          attention_check_passed?: boolean
          attention_check_response?: number
          created_at?: string
          id?: string
          manipulation_check_passed?: boolean
          manipulation_check_response?: string
          participant_id?: string
          speed_flag?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "quality_flags_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants_legacy_v1"
            referencedColumns: ["id"]
          },
        ]
      }
      responses_legacy_v1: {
        Row: {
          ai_helpfulness: number | null
          created_at: string
          decisional_confidence: number
          ei1: number | null
          ei2: number | null
          ei3: number | null
          evaluative_confidence: number
          id: string
          informational_clarity_raw: number
          overall_ambiguity: number
          overall_attractiveness: number
          participant_id: string
          predictive_confidence: number
          predictive_uncertainty_raw: number
          pursuit_intention: number
          recommendation_intention: number
        }
        Insert: {
          ai_helpfulness?: number | null
          created_at?: string
          decisional_confidence: number
          ei1?: number | null
          ei2?: number | null
          ei3?: number | null
          evaluative_confidence: number
          id?: string
          informational_clarity_raw: number
          overall_ambiguity: number
          overall_attractiveness: number
          participant_id: string
          predictive_confidence: number
          predictive_uncertainty_raw: number
          pursuit_intention: number
          recommendation_intention: number
        }
        Update: {
          ai_helpfulness?: number | null
          created_at?: string
          decisional_confidence?: number
          ei1?: number | null
          ei2?: number | null
          ei3?: number | null
          evaluative_confidence?: number
          id?: string
          informational_clarity_raw?: number
          overall_ambiguity?: number
          overall_attractiveness?: number
          participant_id?: string
          predictive_confidence?: number
          predictive_uncertainty_raw?: number
          pursuit_intention?: number
          recommendation_intention?: number
        }
        Relationships: [
          {
            foreignKeyName: "responses_participant_id_fkey"
            columns: ["participant_id"]
            isOneToOne: false
            referencedRelation: "participants_legacy_v1"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_and_increment_condition: { Args: never; Returns: string }
      get_participant_count: { Args: never; Returns: number }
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
