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
      agent_logs: {
        Row: {
          action: string
          agent: string
          brief_id: string | null
          created_at: string
          detail: string | null
          id: string
          user_id: string
        }
        Insert: {
          action: string
          agent: string
          brief_id?: string | null
          created_at?: string
          detail?: string | null
          id?: string
          user_id: string
        }
        Update: {
          action?: string
          agent?: string
          brief_id?: string | null
          created_at?: string
          detail?: string | null
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_logs_brief_id_fkey"
            columns: ["brief_id"]
            isOneToOne: false
            referencedRelation: "briefs"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_settings: {
        Row: {
          agent: string
          created_at: string
          custom_prompt: string | null
          enabled: boolean
          id: string
          updated_at: string
          user_id: string
        }
        Insert: {
          agent: string
          created_at?: string
          custom_prompt?: string | null
          enabled?: boolean
          id?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          agent?: string
          created_at?: string
          custom_prompt?: string | null
          enabled?: boolean
          id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      briefs: {
        Row: {
          biggest_risk: string | null
          brief_date: string
          created_at: string
          id: string
          revenue_snapshot: Json
          status: string
          summary: string | null
          todays_three: Json
          top_opportunity: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          biggest_risk?: string | null
          brief_date?: string
          created_at?: string
          id?: string
          revenue_snapshot?: Json
          status?: string
          summary?: string | null
          todays_three?: Json
          top_opportunity?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          biggest_risk?: string | null
          brief_date?: string
          created_at?: string
          id?: string
          revenue_snapshot?: Json
          status?: string
          summary?: string | null
          todays_three?: Json
          top_opportunity?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      businesses: {
        Row: {
          channels: string[]
          constraints: string | null
          created_at: string
          goals: string[]
          id: string
          name: string
          sector: string | null
          stage: string | null
          updated_at: string
          user_id: string
          voice_notes: string | null
        }
        Insert: {
          channels?: string[]
          constraints?: string | null
          created_at?: string
          goals?: string[]
          id?: string
          name: string
          sector?: string | null
          stage?: string | null
          updated_at?: string
          user_id: string
          voice_notes?: string | null
        }
        Update: {
          channels?: string[]
          constraints?: string | null
          created_at?: string
          goals?: string[]
          id?: string
          name?: string
          sector?: string | null
          stage?: string | null
          updated_at?: string
          user_id?: string
          voice_notes?: string | null
        }
        Relationships: []
      }
      mentions: {
        Row: {
          author: string | null
          created_at: string
          external_url: string
          id: string
          intent: string | null
          matched_keyword: string | null
          platform: string
          posted_at: string | null
          score: number | null
          sentiment: string | null
          snippet: string
          status: string
          suggested_reply: string | null
          summary: string | null
          title: string | null
          updated_at: string
          urgency: number | null
          user_id: string
        }
        Insert: {
          author?: string | null
          created_at?: string
          external_url: string
          id?: string
          intent?: string | null
          matched_keyword?: string | null
          platform: string
          posted_at?: string | null
          score?: number | null
          sentiment?: string | null
          snippet: string
          status?: string
          suggested_reply?: string | null
          summary?: string | null
          title?: string | null
          updated_at?: string
          urgency?: number | null
          user_id: string
        }
        Update: {
          author?: string | null
          created_at?: string
          external_url?: string
          id?: string
          intent?: string | null
          matched_keyword?: string | null
          platform?: string
          posted_at?: string | null
          score?: number | null
          sentiment?: string | null
          snippet?: string
          status?: string
          suggested_reply?: string | null
          summary?: string | null
          title?: string | null
          updated_at?: string
          urgency?: number | null
          user_id?: string
        }
        Relationships: []
      }
      monitor_keywords: {
        Row: {
          created_at: string
          id: string
          keyword: string
          kind: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          keyword: string
          kind?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          keyword?: string
          kind?: string
          user_id?: string
        }
        Relationships: []
      }
      opportunities: {
        Row: {
          brief_id: string | null
          created_at: string
          id: string
          payload: Json
          score: number
          source_agent: string
          status: string
          summary: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          brief_id?: string | null
          created_at?: string
          id?: string
          payload?: Json
          score?: number
          source_agent: string
          status?: string
          summary?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          brief_id?: string | null
          created_at?: string
          id?: string
          payload?: Json
          score?: number
          source_agent?: string
          status?: string
          summary?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "opportunities_brief_id_fkey"
            columns: ["brief_id"]
            isOneToOne: false
            referencedRelation: "briefs"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          full_name: string | null
          id: string
          onboarded_at: string | null
          timezone: string
          updated_at: string
          wake_hour: number
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          onboarded_at?: string | null
          timezone?: string
          updated_at?: string
          wake_hour?: number
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          onboarded_at?: string | null
          timezone?: string
          updated_at?: string
          wake_hour?: number
        }
        Relationships: []
      }
      tasks: {
        Row: {
          agent: string | null
          brief_id: string | null
          created_at: string
          detail: string | null
          due_date: string | null
          id: string
          priority: number
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          agent?: string | null
          brief_id?: string | null
          created_at?: string
          detail?: string | null
          due_date?: string | null
          id?: string
          priority?: number
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          agent?: string | null
          brief_id?: string | null
          created_at?: string
          detail?: string | null
          due_date?: string | null
          id?: string
          priority?: number
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tasks_brief_id_fkey"
            columns: ["brief_id"]
            isOneToOne: false
            referencedRelation: "briefs"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
