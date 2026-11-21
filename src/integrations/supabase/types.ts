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
      agent_execution_attempts: {
        Row: {
          actor_id: string | null
          agent_key: string
          attempted_at: string
          business_id: string
          execution_token: string | null
          id: string
          organization_id: string | null
          outcome: string
          reason: string | null
          user_id: string
        }
        Insert: {
          actor_id?: string | null
          agent_key: string
          attempted_at?: string
          business_id: string
          execution_token?: string | null
          id?: string
          organization_id?: string | null
          outcome: string
          reason?: string | null
          user_id: string
        }
        Update: {
          actor_id?: string | null
          agent_key?: string
          attempted_at?: string
          business_id?: string
          execution_token?: string | null
          id?: string
          organization_id?: string | null
          outcome?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_execution_attempts_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_execution_attempts_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_execution_limits: {
        Row: {
          agent_key: string
          business_id: string
          execution_token: string | null
          id: string
          last_started_at: string | null
          next_allowed_at: string | null
          organization_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          agent_key: string
          business_id: string
          execution_token?: string | null
          id?: string
          last_started_at?: string | null
          next_allowed_at?: string | null
          organization_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          agent_key?: string
          business_id?: string
          execution_token?: string | null
          id?: string
          last_started_at?: string | null
          next_allowed_at?: string | null
          organization_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_execution_limits_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_execution_policies: {
        Row: {
          agent_key: string
          cooldown_seconds: number
          updated_at: string
        }
        Insert: {
          agent_key: string
          cooldown_seconds?: number
          updated_at?: string
        }
        Update: {
          agent_key?: string
          cooldown_seconds?: number
          updated_at?: string
        }
        Relationships: []
      }
      agent_logs: {
        Row: {
          action: string
          agent: string
          brief_id: string | null
          created_at: string
          detail: string | null
          id: string
          organization_id: string | null
          user_id: string
        }
        Insert: {
          action: string
          agent: string
          brief_id?: string | null
          created_at?: string
          detail?: string | null
          id?: string
          organization_id?: string | null
          user_id: string
        }
        Update: {
          action?: string
          agent?: string
          brief_id?: string | null
          created_at?: string
          detail?: string | null
          id?: string
          organization_id?: string | null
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
          {
            foreignKeyName: "agent_logs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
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
          organization_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          agent: string
          created_at?: string
          custom_prompt?: string | null
          enabled?: boolean
          id?: string
          organization_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          agent?: string
          created_at?: string
          custom_prompt?: string | null
          enabled?: boolean
          id?: string
          organization_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_settings_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      brief_execution_claims: {
        Row: {
          business_date: string
          business_id: string
          lease_until: string | null
          organization_id: string | null
          state: string
          token: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          business_date: string
          business_id: string
          lease_until?: string | null
          organization_id?: string | null
          state?: string
          token?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          business_date?: string
          business_id?: string
          lease_until?: string | null
          organization_id?: string | null
          state?: string
          token?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "brief_execution_claims_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "brief_execution_claims_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      briefs: {
        Row: {
          biggest_risk: string | null
          brief_date: string
          business_id: string | null
          created_at: string
          generation_revision: number
          id: string
          organization_id: string | null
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
          business_id?: string | null
          created_at?: string
          generation_revision?: number
          id?: string
          organization_id?: string | null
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
          business_id?: string | null
          created_at?: string
          generation_revision?: number
          id?: string
          organization_id?: string | null
          revenue_snapshot?: Json
          status?: string
          summary?: string | null
          todays_three?: Json
          top_opportunity?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "briefs_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "briefs_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      businesses: {
        Row: {
          channels: string[]
          constraints: string | null
          created_at: string
          goals: string[]
          id: string
          name: string
          organization_id: string | null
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
          organization_id?: string | null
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
          organization_id?: string | null
          sector?: string | null
          stage?: string | null
          updated_at?: string
          user_id?: string
          voice_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "businesses_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      mentions: {
        Row: {
          author: string | null
          created_at: string
          external_url: string
          id: string
          intent: string | null
          matched_keyword: string | null
          organization_id: string | null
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
          organization_id?: string | null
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
          organization_id?: string | null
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
        Relationships: [
          {
            foreignKeyName: "mentions_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      monitor_keywords: {
        Row: {
          created_at: string
          id: string
          keyword: string
          kind: string
          organization_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          keyword: string
          kind?: string
          organization_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          keyword?: string
          kind?: string
          organization_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "monitor_keywords_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      opportunities: {
        Row: {
          brief_id: string | null
          business_id: string | null
          content_edited: boolean
          created_at: string
          discovered_at: string
          id: string
          identity_active: boolean
          last_seen_at: string
          organization_id: string | null
          payload: Json
          score: number
          source_agent: string
          source_key: string | null
          source_url: string | null
          status: string
          summary: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          brief_id?: string | null
          business_id?: string | null
          content_edited?: boolean
          created_at?: string
          discovered_at?: string
          id?: string
          identity_active?: boolean
          last_seen_at?: string
          organization_id?: string | null
          payload?: Json
          score?: number
          source_agent: string
          source_key?: string | null
          source_url?: string | null
          status?: string
          summary?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          brief_id?: string | null
          business_id?: string | null
          content_edited?: boolean
          created_at?: string
          discovered_at?: string
          id?: string
          identity_active?: boolean
          last_seen_at?: string
          organization_id?: string | null
          payload?: Json
          score?: number
          source_agent?: string
          source_key?: string | null
          source_url?: string | null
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
          {
            foreignKeyName: "opportunities_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "opportunities_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_agent_execution_attempts: {
        Row: {
          actor_id: string | null
          agent_key: string
          attempted_at: string
          business_id: string
          execution_token: string | null
          id: string
          organization_id: string | null
          outcome: string
          reason: string | null
          user_id: string
        }
        Insert: {
          actor_id?: string | null
          agent_key: string
          attempted_at?: string
          business_id: string
          execution_token?: string | null
          id?: string
          organization_id?: string | null
          outcome: string
          reason?: string | null
          user_id: string
        }
        Update: {
          actor_id?: string | null
          agent_key?: string
          attempted_at?: string
          business_id?: string
          execution_token?: string | null
          id?: string
          organization_id?: string | null
          outcome?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_agent_execution_attempts_business_scope_fk"
            columns: ["business_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "org_businesses"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "org_agent_execution_attempts_organization_fk"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_agent_execution_limits: {
        Row: {
          agent_key: string
          business_id: string
          execution_token: string | null
          id: string
          last_started_at: string | null
          next_allowed_at: string | null
          organization_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          agent_key: string
          business_id: string
          execution_token?: string | null
          id?: string
          last_started_at?: string | null
          next_allowed_at?: string | null
          organization_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          agent_key?: string
          business_id?: string
          execution_token?: string | null
          id?: string
          last_started_at?: string | null
          next_allowed_at?: string | null
          organization_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_agent_execution_limits_business_scope_fk"
            columns: ["business_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "org_businesses"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "org_agent_execution_limits_organization_fk"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_agent_logs: {
        Row: {
          action: string
          agent: string
          brief_id: string | null
          business_id: string
          created_at: string
          detail: string | null
          id: string
          organization_id: string | null
          user_id: string
        }
        Insert: {
          action: string
          agent: string
          brief_id?: string | null
          business_id: string
          created_at?: string
          detail?: string | null
          id?: string
          organization_id?: string | null
          user_id: string
        }
        Update: {
          action?: string
          agent?: string
          brief_id?: string | null
          business_id?: string
          created_at?: string
          detail?: string | null
          id?: string
          organization_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_agent_logs_brief_scope_fk"
            columns: ["brief_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "org_briefs"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "org_agent_logs_business_scope_fk"
            columns: ["business_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "org_businesses"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "org_agent_logs_organization_fk"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_agent_settings: {
        Row: {
          agent: string
          business_id: string | null
          created_at: string
          custom_prompt: string | null
          enabled: boolean
          id: string
          organization_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          agent: string
          business_id?: string | null
          created_at?: string
          custom_prompt?: string | null
          enabled?: boolean
          id?: string
          organization_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          agent?: string
          business_id?: string | null
          created_at?: string
          custom_prompt?: string | null
          enabled?: boolean
          id?: string
          organization_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_agent_settings_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "org_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_agent_settings_organization_fk"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_brief_execution_claims: {
        Row: {
          business_date: string
          business_id: string
          lease_until: string | null
          organization_id: string | null
          state: string
          token: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          business_date: string
          business_id: string
          lease_until?: string | null
          organization_id?: string | null
          state?: string
          token?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          business_date?: string
          business_id?: string
          lease_until?: string | null
          organization_id?: string | null
          state?: string
          token?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_brief_execution_claims_business_scope_fk"
            columns: ["business_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "org_businesses"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "org_brief_execution_claims_organization_fk"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_briefs: {
        Row: {
          biggest_risk: string | null
          brief_date: string
          business_id: string
          created_at: string
          generation_revision: number
          id: string
          organization_id: string | null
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
          business_id: string
          created_at?: string
          generation_revision?: number
          id?: string
          organization_id?: string | null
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
          business_id?: string
          created_at?: string
          generation_revision?: number
          id?: string
          organization_id?: string | null
          revenue_snapshot?: Json
          status?: string
          summary?: string | null
          todays_three?: Json
          top_opportunity?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_briefs_business_scope_fk"
            columns: ["business_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "org_businesses"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "org_briefs_organization_fk"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_business_knowledge: {
        Row: {
          business_id: string
          content: string | null
          created_at: string
          id: string
          kind: string
          organization_id: string
          title: string
          updated_at: string
          url: string | null
          user_id: string
        }
        Insert: {
          business_id: string
          content?: string | null
          created_at?: string
          id?: string
          kind?: string
          organization_id: string
          title: string
          updated_at?: string
          url?: string | null
          user_id?: string
        }
        Update: {
          business_id?: string
          content?: string | null
          created_at?: string
          id?: string
          kind?: string
          organization_id?: string
          title?: string
          updated_at?: string
          url?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_business_knowledge_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "org_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_business_knowledge_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_businesses: {
        Row: {
          archived_at: string | null
          challenges: string | null
          channels: string[]
          competitors: string | null
          constraints: string | null
          country: string | null
          created_at: string
          employee_range: string | null
          goals: string[]
          id: string
          location: string | null
          marketing_strategy: string | null
          name: string
          notification_preference: string
          operating_model: string | null
          operating_procedures: string | null
          organization_id: string | null
          products_services: string | null
          revenue_range: string | null
          sector: string | null
          stage: string | null
          target_customers: string | null
          updated_at: string
          user_id: string
          voice_notes: string | null
        }
        Insert: {
          archived_at?: string | null
          challenges?: string | null
          channels?: string[]
          competitors?: string | null
          constraints?: string | null
          country?: string | null
          created_at?: string
          employee_range?: string | null
          goals?: string[]
          id?: string
          location?: string | null
          marketing_strategy?: string | null
          name: string
          notification_preference?: string
          operating_model?: string | null
          operating_procedures?: string | null
          organization_id?: string | null
          products_services?: string | null
          revenue_range?: string | null
          sector?: string | null
          stage?: string | null
          target_customers?: string | null
          updated_at?: string
          user_id: string
          voice_notes?: string | null
        }
        Update: {
          archived_at?: string | null
          challenges?: string | null
          channels?: string[]
          competitors?: string | null
          constraints?: string | null
          country?: string | null
          created_at?: string
          employee_range?: string | null
          goals?: string[]
          id?: string
          location?: string | null
          marketing_strategy?: string | null
          name?: string
          notification_preference?: string
          operating_model?: string | null
          operating_procedures?: string | null
          organization_id?: string | null
          products_services?: string | null
          revenue_range?: string | null
          sector?: string | null
          stage?: string | null
          target_customers?: string | null
          updated_at?: string
          user_id?: string
          voice_notes?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "org_businesses_organization_fk"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_mentions: {
        Row: {
          author: string | null
          business_id: string
          created_at: string
          external_url: string
          id: string
          intent: string | null
          matched_keyword: string | null
          organization_id: string | null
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
          business_id: string
          created_at?: string
          external_url: string
          id?: string
          intent?: string | null
          matched_keyword?: string | null
          organization_id?: string | null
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
          business_id?: string
          created_at?: string
          external_url?: string
          id?: string
          intent?: string | null
          matched_keyword?: string | null
          organization_id?: string | null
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
        Relationships: [
          {
            foreignKeyName: "org_mentions_business_scope_fk"
            columns: ["business_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "org_businesses"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "org_mentions_organization_fk"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_monitor_keywords: {
        Row: {
          business_id: string
          created_at: string
          id: string
          keyword: string
          kind: string
          organization_id: string | null
          user_id: string
        }
        Insert: {
          business_id: string
          created_at?: string
          id?: string
          keyword: string
          kind?: string
          organization_id?: string | null
          user_id: string
        }
        Update: {
          business_id?: string
          created_at?: string
          id?: string
          keyword?: string
          kind?: string
          organization_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_monitor_keywords_business_id_fkey"
            columns: ["business_id"]
            isOneToOne: false
            referencedRelation: "org_businesses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "org_monitor_keywords_organization_fk"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_opportunities: {
        Row: {
          brief_id: string | null
          business_id: string
          content_edited: boolean
          created_at: string
          discovered_at: string
          id: string
          identity_active: boolean
          last_seen_at: string
          organization_id: string | null
          payload: Json
          score: number
          source_agent: string
          source_key: string | null
          source_url: string | null
          status: string
          summary: string | null
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          brief_id?: string | null
          business_id: string
          content_edited?: boolean
          created_at?: string
          discovered_at?: string
          id?: string
          identity_active?: boolean
          last_seen_at?: string
          organization_id?: string | null
          payload?: Json
          score?: number
          source_agent: string
          source_key?: string | null
          source_url?: string | null
          status?: string
          summary?: string | null
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          brief_id?: string | null
          business_id?: string
          content_edited?: boolean
          created_at?: string
          discovered_at?: string
          id?: string
          identity_active?: boolean
          last_seen_at?: string
          organization_id?: string | null
          payload?: Json
          score?: number
          source_agent?: string
          source_key?: string | null
          source_url?: string | null
          status?: string
          summary?: string | null
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_opportunities_brief_scope_fk"
            columns: ["brief_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "org_briefs"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "org_opportunities_business_scope_fk"
            columns: ["business_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "org_businesses"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "org_opportunities_organization_fk"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      org_tasks: {
        Row: {
          agent: string | null
          brief_id: string | null
          business_id: string
          created_at: string
          detail: string | null
          due_date: string | null
          generated_key: string | null
          generation_revision: number | null
          id: string
          manually_modified: boolean
          organization_id: string | null
          priority: number
          status: string
          title: string
          updated_at: string
          user_id: string
        }
        Insert: {
          agent?: string | null
          brief_id?: string | null
          business_id: string
          created_at?: string
          detail?: string | null
          due_date?: string | null
          generated_key?: string | null
          generation_revision?: number | null
          id?: string
          manually_modified?: boolean
          organization_id?: string | null
          priority?: number
          status?: string
          title: string
          updated_at?: string
          user_id: string
        }
        Update: {
          agent?: string | null
          brief_id?: string | null
          business_id?: string
          created_at?: string
          detail?: string | null
          due_date?: string | null
          generated_key?: string | null
          generation_revision?: number | null
          id?: string
          manually_modified?: boolean
          organization_id?: string | null
          priority?: number
          status?: string
          title?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "org_tasks_brief_scope_fk"
            columns: ["brief_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "org_briefs"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "org_tasks_business_scope_fk"
            columns: ["business_id", "organization_id"]
            isOneToOne: false
            referencedRelation: "org_businesses"
            referencedColumns: ["id", "organization_id"]
          },
          {
            foreignKeyName: "org_tasks_organization_fk"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_audit: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          detail: Json
          id: string
          organization_id: string
          subject_id: string | null
        }
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          detail?: Json
          id?: string
          organization_id: string
          subject_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          detail?: Json
          id?: string
          organization_id?: string
          subject_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "organization_audit_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_execution_policies: {
        Row: {
          agent_key: string
          cooldown_seconds: number
          organization_id: string
        }
        Insert: {
          agent_key: string
          cooldown_seconds: number
          organization_id: string
        }
        Update: {
          agent_key?: string
          cooldown_seconds?: number
          organization_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_execution_policies_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_invitations: {
        Row: {
          accepted_by: string | null
          created_at: string
          email: string
          expires_at: string
          id: string
          invited_by: string
          organization_id: string
          role: string
          status: string
          token_hash: string
        }
        Insert: {
          accepted_by?: string | null
          created_at?: string
          email: string
          expires_at: string
          id?: string
          invited_by: string
          organization_id: string
          role: string
          status?: string
          token_hash: string
        }
        Update: {
          accepted_by?: string | null
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          invited_by?: string
          organization_id?: string
          role?: string
          status?: string
          token_hash?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_invitations_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_legacy_mapping: {
        Row: {
          organization_id: string
          user_id: string
        }
        Insert: {
          organization_id: string
          user_id: string
        }
        Update: {
          organization_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_legacy_mapping_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: true
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_memberships: {
        Row: {
          created_at: string
          id: string
          invited_by: string | null
          joined_at: string | null
          organization_id: string
          role: string
          status: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          invited_by?: string | null
          joined_at?: string | null
          organization_id: string
          role: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invited_by?: string | null
          joined_at?: string | null
          organization_id?: string
          role?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_memberships_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organization_preferences: {
        Row: {
          business_id: string | null
          organization_id: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          business_id?: string | null
          organization_id?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          business_id?: string | null
          organization_id?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "organization_preferences_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
            referencedColumns: ["id"]
          },
        ]
      }
      organizations: {
        Row: {
          country: string | null
          created_at: string
          id: string
          industry: string | null
          logo_url: string | null
          name: string
          slug: string
          status: string
          timezone: string
          updated_at: string
          wake_hour: number
        }
        Insert: {
          country?: string | null
          created_at?: string
          id?: string
          industry?: string | null
          logo_url?: string | null
          name: string
          slug: string
          status?: string
          timezone?: string
          updated_at?: string
          wake_hour?: number
        }
        Update: {
          country?: string | null
          created_at?: string
          id?: string
          industry?: string | null
          logo_url?: string | null
          name?: string
          slug?: string
          status?: string
          timezone?: string
          updated_at?: string
          wake_hour?: number
        }
        Relationships: []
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
          generated_key: string | null
          generation_revision: number | null
          id: string
          manually_modified: boolean
          organization_id: string | null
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
          generated_key?: string | null
          generation_revision?: number | null
          id?: string
          manually_modified?: boolean
          organization_id?: string | null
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
          generated_key?: string | null
          generation_revision?: number | null
          id?: string
          manually_modified?: boolean
          organization_id?: string | null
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
          {
            foreignKeyName: "tasks_organization_id_fkey"
            columns: ["organization_id"]
            isOneToOne: false
            referencedRelation: "organizations"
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
      p1_admin_execution: {
        Args: {
          p_agent: string
          p_business: string
          p_reason: string
          p_reset: boolean
          p_seconds: number
        }
        Returns: undefined
      }
      p1_agent_enabled: {
        Args: { p_agent: string; p_user: string }
        Returns: boolean
      }
      p1_agent_role: { Args: { value: string }; Returns: string }
      p1_assert_owner: {
        Args: { p_business: string; p_user: string }
        Returns: undefined
      }
      p1_canonical_url: { Args: { value: string }; Returns: string }
      p1_claim_brief: {
        Args: {
          p_business: string
          p_date: string
          p_regenerate?: boolean
          p_user: string
        }
        Returns: Json
      }
      p1_commit_brief: {
        Args: {
          p_business: string
          p_date: string
          p_output: Json
          p_token: string
          p_user: string
        }
        Returns: string
      }
      p1_finish_agent: {
        Args: {
          p_agent: string
          p_business: string
          p_outcome: string
          p_token: string
          p_user: string
        }
        Returns: undefined
      }
      p1_release_brief: {
        Args: {
          p_business: string
          p_date: string
          p_token: string
          p_user: string
        }
        Returns: undefined
      }
      p1_reserve_agent: {
        Args: { p_agent: string; p_business: string; p_user: string }
        Returns: Json
      }
      p1_save_opportunities: {
        Args: {
          p_brief?: string
          p_business: string
          p_items: Json
          p_user: string
        }
        Returns: Json
      }
      p2_accept_invite: { Args: { p_token: string }; Returns: string }
      p2_admin_execution: {
        Args: {
          p_agent: string
          p_business: string
          p_reason: string
          p_reset: boolean
          p_seconds: number
        }
        Returns: undefined
      }
      p2_agent_enabled: {
        Args: { p_agent: string; p_user: string }
        Returns: boolean
      }
      p2_assert_owner: {
        Args: { p_business: string; p_user: string }
        Returns: undefined
      }
      p2_change_membership: {
        Args: {
          p_org: string
          p_role: string
          p_status: string
          p_user: string
        }
        Returns: undefined
      }
      p2_claim_brief: {
        Args: {
          p_business: string
          p_date: string
          p_regenerate?: boolean
          p_user: string
        }
        Returns: Json
      }
      p2_commit_brief: {
        Args: {
          p_business: string
          p_date: string
          p_output: Json
          p_token: string
          p_user: string
        }
        Returns: string
      }
      p2_create_organization: {
        Args: { p_name: string; p_timezone?: string }
        Returns: string
      }
      p2_finish_agent: {
        Args: {
          p_agent: string
          p_business: string
          p_outcome: string
          p_token: string
          p_user: string
        }
        Returns: undefined
      }
      p2_invite: {
        Args: { p_email: string; p_org: string; p_role: string }
        Returns: Json
      }
      p2_log_agent: {
        Args: {
          p_action: string
          p_agent: string
          p_business: string
          p_detail: string
        }
        Returns: undefined
      }
      p2_member_directory: {
        Args: { p_org: string }
        Returns: {
          full_name: string
          id: string
          role: string
          status: string
          user_id: string
        }[]
      }
      p2_preservation_check: {
        Args: never
        Returns: {
          copied_count: number
          legacy_count: number
          mismatches: number
          table_name: string
        }[]
      }
      p2_release_brief: {
        Args: {
          p_business: string
          p_date: string
          p_token: string
          p_user: string
        }
        Returns: undefined
      }
      p2_require_admin: { Args: { p_org: string }; Returns: string }
      p2_reserve_agent: {
        Args: { p_agent: string; p_business: string; p_user: string }
        Returns: Json
      }
      p2_revoke_invite: {
        Args: { p_id: string; p_org: string }
        Returns: undefined
      }
      p2_role: { Args: { p_org: string }; Returns: string }
      p2_save_opportunities: {
        Args: {
          p_brief?: string
          p_business: string
          p_items: Json
          p_user: string
        }
        Returns: Json
      }
      p2_update_organization: {
        Args: { p_data: Json; p_org: string }
        Returns: undefined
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
