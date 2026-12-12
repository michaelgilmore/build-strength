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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      body_measurements: {
        Row: {
          arm_in: number | null
          body_weight_lbs: number | null
          created_at: string
          id: string
          measured_on: string
          updated_at: string
          user_id: string
          waist_in: number | null
        }
        ComputedFields: never
        Insert: {
          arm_in?: number | null
          body_weight_lbs?: number | null
          created_at?: string
          id?: string
          measured_on?: string
          updated_at?: string
          user_id: string
          waist_in?: number | null
        }
        Update: {
          arm_in?: number | null
          body_weight_lbs?: number | null
          created_at?: string
          id?: string
          measured_on?: string
          updated_at?: string
          user_id?: string
          waist_in?: number | null
        }
        Relationships: []
      }
      exercises: {
        Row: {
          active_technique: string | null
          angle_note: string | null
          created_at: string
          current_weight: number
          duration_seconds: number | null
          equipment: string | null
          form_cues: string[]
          id: string
          image_url: string | null
          is_compound: boolean
          max_load: number | null
          muscles: string[] | null
          name: string
          notes: string | null
          rep_max: number
          rep_min: number
          reps: number
          rest_seconds: number | null
          sets: number
          starting_weight: number
          updated_at: string
          user_id: string
          video_url: string | null
          weight_increment: number
          workout_type: string
        }
        ComputedFields: never
        Insert: {
          active_technique?: string | null
          angle_note?: string | null
          created_at?: string
          current_weight?: number
          duration_seconds?: number | null
          equipment?: string | null
          form_cues?: string[]
          id?: string
          image_url?: string | null
          is_compound?: boolean
          max_load?: number | null
          muscles?: string[] | null
          name: string
          notes?: string | null
          rep_max?: number
          rep_min?: number
          reps?: number
          rest_seconds?: number | null
          sets?: number
          starting_weight?: number
          updated_at?: string
          user_id: string
          video_url?: string | null
          weight_increment?: number
          workout_type?: string
        }
        Update: {
          active_technique?: string | null
          angle_note?: string | null
          created_at?: string
          current_weight?: number
          duration_seconds?: number | null
          equipment?: string | null
          form_cues?: string[]
          id?: string
          image_url?: string | null
          is_compound?: boolean
          max_load?: number | null
          muscles?: string[] | null
          name?: string
          notes?: string | null
          rep_max?: number
          rep_min?: number
          reps?: number
          rest_seconds?: number | null
          sets?: number
          starting_weight?: number
          updated_at?: string
          user_id?: string
          video_url?: string | null
          weight_increment?: number
          workout_type?: string
        }
        Relationships: []
      }
      nutrition_days: {
        Row: {
          created_at: string
          creatine_taken: boolean
          entry_date: string
          id: string
          protein_meals: number[]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          creatine_taken?: boolean
          entry_date?: string
          id?: string
          protein_meals?: number[]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          creatine_taken?: boolean
          entry_date?: string
          id?: string
          protein_meals?: number[]
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string | null
          email: string | null
          id: string
          updated_at: string
          user_id: string
          username: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
          user_id: string
          username: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string | null
          id?: string
          updated_at?: string
          user_id?: string
          username?: string
        }
        Relationships: []
      }
      routine_days: {
        Row: {
          audio_url: string | null
          circuit: string | null
          created_at: string
          day_of_week: number
          exercise_id: string
          exercise_order: number
          id: string
          routine_id: string
          superset_group: string | null
        }
        ComputedFields: never
        Insert: {
          audio_url?: string | null
          circuit?: string | null
          created_at?: string
          day_of_week: number
          exercise_id: string
          exercise_order?: number
          id?: string
          routine_id: string
          superset_group?: string | null
        }
        Update: {
          audio_url?: string | null
          circuit?: string | null
          created_at?: string
          day_of_week?: number
          exercise_id?: string
          exercise_order?: number
          id?: string
          routine_id?: string
          superset_group?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "routine_days_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routine_days_routine_id_fkey"
            columns: ["routine_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id"]
          },
        ]
      }
      routines: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          is_shared: boolean
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_shared?: boolean
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          is_shared?: boolean
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      training_settings: {
        Row: {
          created_at: string
          equipment: NonNullable<Json>
          goal_weight_lbs: number | null
          height_in: number | null
          program_start_date: string
          protein_per_lb: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          equipment?: NonNullable<Json>
          goal_weight_lbs?: number | null
          height_in?: number | null
          program_start_date?: string
          protein_per_lb?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          equipment?: NonNullable<Json>
          goal_weight_lbs?: number | null
          height_in?: number | null
          program_start_date?: string
          protein_per_lb?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      workout_journal: {
        Row: {
          content: string
          created_at: string
          entry_date: string
          id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          entry_date: string
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          entry_date?: string
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      workout_logs: {
        Row: {
          completed_at: string
          difficulty_feedback: string | null
          exercise_id: string | null
          exercise_name: string
          id: string
          reps: number
          rir: number | null
          set_number: number
          technique: string | null
          user_id: string
          weight_used: number
          workout_type: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          difficulty_feedback?: string | null
          exercise_id?: string | null
          exercise_name: string
          id?: string
          reps?: number
          rir?: number | null
          set_number: number
          technique?: string | null
          user_id: string
          weight_used: number
          workout_type: string
        }
        Update: {
          completed_at?: string
          difficulty_feedback?: string | null
          exercise_id?: string | null
          exercise_name?: string
          id?: string
          reps?: number
          rir?: number | null
          set_number?: number
          technique?: string | null
          user_id?: string
          weight_used?: number
          workout_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_logs_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "moderator" | "user"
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
    Enums: {
      app_role: ["admin", "moderator", "user"],
    },
  },
} as const
