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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      analytics_events: {
        Row: {
          created_at: string
          id: number
          type: string
          workshop_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: never
          type: string
          workshop_id: string
        }
        Update: {
          created_at?: string
          id?: never
          type?: string
          workshop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analytics_events_workshop_id_fkey"
            columns: ["workshop_id"]
            isOneToOne: false
            referencedRelation: "workshops"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          consent: boolean
          created_at: string
          email: string | null
          id: string
          message: string
          name: string
          phone: string
          source: string
          status: string
          workshop_id: string
        }
        ComputedFields: never
        Insert: {
          consent: boolean
          created_at?: string
          email?: string | null
          id?: string
          message: string
          name: string
          phone: string
          source?: string
          status?: string
          workshop_id: string
        }
        Update: {
          consent?: boolean
          created_at?: string
          email?: string | null
          id?: string
          message?: string
          name?: string
          phone?: string
          source?: string
          status?: string
          workshop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "leads_workshop_id_fkey"
            columns: ["workshop_id"]
            isOneToOne: false
            referencedRelation: "workshops"
            referencedColumns: ["id"]
          },
        ]
      }
      media_assets: {
        Row: {
          alt: string | null
          created_at: string
          id: string
          kind: string
          mime_type: string
          path: string
          size_bytes: number
          url: string
          workshop_id: string
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          created_at?: string
          id?: string
          kind: string
          mime_type: string
          path: string
          size_bytes: number
          url: string
          workshop_id: string
        }
        Update: {
          alt?: string | null
          created_at?: string
          id?: string
          kind?: string
          mime_type?: string
          path?: string
          size_bytes?: number
          url?: string
          workshop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "media_assets_workshop_id_fkey"
            columns: ["workshop_id"]
            isOneToOne: false
            referencedRelation: "workshops"
            referencedColumns: ["id"]
          },
        ]
      }
      services: {
        Row: {
          active: boolean
          category: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          position: number
          price_note: string | null
          workshop_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          position?: number
          price_note?: string | null
          workshop_id: string
        }
        Update: {
          active?: boolean
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          position?: number
          price_note?: string | null
          workshop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "services_workshop_id_fkey"
            columns: ["workshop_id"]
            isOneToOne: false
            referencedRelation: "workshops"
            referencedColumns: ["id"]
          },
        ]
      }
      workshop_members: {
        Row: {
          created_at: string
          role: Database["public"]["Enums"]["workshop_role"]
          user_id: string
          workshop_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          role?: Database["public"]["Enums"]["workshop_role"]
          user_id: string
          workshop_id: string
        }
        Update: {
          created_at?: string
          role?: Database["public"]["Enums"]["workshop_role"]
          user_id?: string
          workshop_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workshop_members_workshop_id_fkey"
            columns: ["workshop_id"]
            isOneToOne: false
            referencedRelation: "workshops"
            referencedColumns: ["id"]
          },
        ]
      }
      workshops: {
        Row: {
          city: string | null
          cover_url: string | null
          created_at: string
          description: string | null
          differentials: string[]
          email: string | null
          facebook: string | null
          google_maps_url: string | null
          google_place_id: string | null
          hours: NonNullable<Json>
          id: string
          instagram: string | null
          logo_url: string | null
          name: string
          neighborhood: string | null
          onboarding_done: boolean
          onboarding_step: number
          phone: string | null
          postal_code: string | null
          published_at: string | null
          seo_description: string | null
          seo_title: string | null
          slug: string
          specialties: string[]
          state: string | null
          status: Database["public"]["Enums"]["workshop_status"]
          site_theme: Json | null
          street: string | null
          tagline: string | null
          template: Database["public"]["Enums"]["site_template"]
          updated_at: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          city?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          differentials?: string[]
          email?: string | null
          facebook?: string | null
          google_maps_url?: string | null
          google_place_id?: string | null
          hours?: NonNullable<Json>
          id?: string
          instagram?: string | null
          logo_url?: string | null
          name: string
          neighborhood?: string | null
          onboarding_done?: boolean
          onboarding_step?: number
          phone?: string | null
          postal_code?: string | null
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          specialties?: string[]
          state?: string | null
          status?: Database["public"]["Enums"]["workshop_status"]
          site_theme?: Json | null
          street?: string | null
          tagline?: string | null
          template?: Database["public"]["Enums"]["site_template"]
          updated_at?: string
          whatsapp?: string | null
        }
        Update: {
          google_maps_url?: string | null
          google_place_id?: string | null
          city?: string | null
          cover_url?: string | null
          created_at?: string
          description?: string | null
          differentials?: string[]
          email?: string | null
          facebook?: string | null
          hours?: NonNullable<Json>
          id?: string
          instagram?: string | null
          logo_url?: string | null
          name?: string
          neighborhood?: string | null
          onboarding_done?: boolean
          onboarding_step?: number
          phone?: string | null
          postal_code?: string | null
          published_at?: string | null
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          specialties?: string[]
          state?: string | null
          status?: Database["public"]["Enums"]["workshop_status"]
          site_theme?: Json | null
          street?: string | null
          tagline?: string | null
          template?: Database["public"]["Enums"]["site_template"]
          updated_at?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_workshop: {
        Args: { _name: string; _slug: string }
        Returns: string
      }
      user_workshop_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
    }
    Enums: {
      site_template: "essencial" | "profissional" | "premium"
      workshop_role: "owner" | "editor"
      workshop_status: "draft" | "published"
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
      site_template: ["essencial", "profissional", "premium"],
      workshop_role: ["owner", "editor"],
      workshop_status: ["draft", "published"],
    },
  },
} as const
