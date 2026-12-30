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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      platform_masters: {
        Row: {
          user_id: string
        }
        ComputedFields: never
        Insert: {
          user_id: string
        }
        Update: {
          user_id?: string
        }
        Relationships: []
      }
      platform_modules: {
        Row: {
          description: string
          id: string
          label: string
          sort: number
        }
        ComputedFields: never
        Insert: {
          description?: string
          id: string
          label: string
          sort?: number
        }
        Update: {
          description?: string
          id?: string
          label?: string
          sort?: number
        }
        Relationships: []
      }
      product_overrides: {
        Row: {
          brand: string
          category: string
          condition: string
          id: string
          image: string
          last_sold_at: string | null
          model: string
          price: number
          size: string
          sold: number
          stock: number
        }
        ComputedFields: never
        Insert: {
          brand: string
          category: string
          condition: string
          id: string
          image?: string
          last_sold_at?: string | null
          model: string
          price: number
          size: string
          sold?: number
          stock?: number
        }
        Update: {
          brand?: string
          category?: string
          condition?: string
          id?: string
          image?: string
          last_sold_at?: string | null
          model?: string
          price?: number
          size?: string
          sold?: number
          stock?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_path: string | null
          display_name: string
          id: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          display_name?: string
          id: string
        }
        Update: {
          avatar_path?: string | null
          display_name?: string
          id?: string
        }
        Relationships: []
      }
      store_admin_assignments: {
        Row: {
          email: string
          store_id: string
        }
        ComputedFields: never
        Insert: {
          email: string
          store_id: string
        }
        Update: {
          email?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_admin_assignments_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      store_appointments: {
        Row: {
          created_at: string
          customer_name: string
          customer_phone: string
          ends_at: string
          id: string
          price: number
          professional_id: string
          professional_name: string
          slot_id: string
          specialty: string
          starts_at: string
          status: string
          store_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name: string
          customer_phone: string
          ends_at: string
          id?: string
          price: number
          professional_id: string
          professional_name: string
          slot_id: string
          specialty: string
          starts_at: string
          status?: string
          store_id: string
        }
        Update: {
          created_at?: string
          customer_name?: string
          customer_phone?: string
          ends_at?: string
          id?: string
          price?: number
          professional_id?: string
          professional_name?: string
          slot_id?: string
          specialty?: string
          starts_at?: string
          status?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_appointments_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_appointments_store_id_professional_id_fkey"
            columns: ["store_id", "professional_id"]
            isOneToOne: false
            referencedRelation: "store_professionals"
            referencedColumns: ["store_id", "id"]
          },
          {
            foreignKeyName: "store_appointments_store_id_slot_id_fkey"
            columns: ["store_id", "slot_id"]
            isOneToOne: false
            referencedRelation: "store_service_slots"
            referencedColumns: ["store_id", "id"]
          },
        ]
      }
      store_categories: {
        Row: {
          id: string
          label: string
          store_id: string
        }
        ComputedFields: never
        Insert: {
          id: string
          label: string
          store_id: string
        }
        Update: {
          id?: string
          label?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_categories_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      store_memberships: {
        Row: {
          store_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          store_id: string
          user_id: string
        }
        Update: {
          store_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_memberships_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      store_orders: {
        Row: {
          created_at: string
          customer_name: string
          customer_phone: string
          delivery: NonNullable<Json>
          id: string
          items: NonNullable<Json>
          notes: string
          number: number
          status: string
          store_id: string
          total: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_name: string
          customer_phone: string
          delivery?: NonNullable<Json>
          id?: string
          items: NonNullable<Json>
          notes?: string
          number: number
          status?: string
          store_id: string
          total: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_name?: string
          customer_phone?: string
          delivery?: NonNullable<Json>
          id?: string
          items?: NonNullable<Json>
          notes?: string
          number?: number
          status?: string
          store_id?: string
          total?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_orders_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      store_products: {
        Row: {
          attributes: NonNullable<Json>
          brand: string
          category: string
          condition: string
          created_at: string
          deleted: boolean
          id: string
          image: string
          images: NonNullable<Json>
          last_sold_at: string | null
          model: string
          price: number
          reserved: number
          size: string
          sold: number
          status: string
          stock: number
          store_id: string
          variants: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          attributes?: NonNullable<Json>
          brand?: string
          category: string
          condition?: string
          created_at?: string
          deleted?: boolean
          id: string
          image?: string
          images?: NonNullable<Json>
          last_sold_at?: string | null
          model: string
          price: number
          reserved?: number
          size?: string
          sold?: number
          status?: string
          stock?: number
          store_id: string
          variants?: NonNullable<Json>
        }
        Update: {
          attributes?: NonNullable<Json>
          brand?: string
          category?: string
          condition?: string
          created_at?: string
          deleted?: boolean
          id?: string
          image?: string
          images?: NonNullable<Json>
          last_sold_at?: string | null
          model?: string
          price?: number
          reserved?: number
          size?: string
          sold?: number
          status?: string
          stock?: number
          store_id?: string
          variants?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "store_products_store_id_category_fkey"
            columns: ["store_id", "category"]
            isOneToOne: false
            referencedRelation: "store_categories"
            referencedColumns: ["store_id", "id"]
          },
          {
            foreignKeyName: "store_products_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      store_professionals: {
        Row: {
          active: boolean
          bio: string
          created_at: string
          duration_minutes: number
          id: string
          instagram: string
          name: string
          photo: string
          price: number
          samples: NonNullable<Json>
          specialty: string
          store_id: string
          tiktok: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          bio?: string
          created_at?: string
          duration_minutes?: number
          id?: string
          instagram?: string
          name: string
          photo?: string
          price?: number
          samples?: NonNullable<Json>
          specialty?: string
          store_id: string
          tiktok?: string
        }
        Update: {
          active?: boolean
          bio?: string
          created_at?: string
          duration_minutes?: number
          id?: string
          instagram?: string
          name?: string
          photo?: string
          price?: number
          samples?: NonNullable<Json>
          specialty?: string
          store_id?: string
          tiktok?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_professionals_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      store_sales: {
        Row: {
          id: string
          order_id: string | null
          product_id: string
          product_name: string
          quantity: number
          sold_at: string
          store_id: string
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          order_id?: string | null
          product_id: string
          product_name: string
          quantity: number
          sold_at?: string
          store_id: string
          unit_price: number
        }
        Update: {
          id?: string
          order_id?: string | null
          product_id?: string
          product_name?: string
          quantity?: number
          sold_at?: string
          store_id?: string
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "store_sales_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "store_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_sales_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_sales_store_id_product_id_fkey"
            columns: ["store_id", "product_id"]
            isOneToOne: false
            referencedRelation: "store_products"
            referencedColumns: ["store_id", "id"]
          },
        ]
      }
      store_service_slots: {
        Row: {
          enabled: boolean
          ends_at: string
          id: string
          professional_id: string
          starts_at: string
          store_id: string
        }
        ComputedFields: never
        Insert: {
          enabled?: boolean
          ends_at: string
          id?: string
          professional_id: string
          starts_at: string
          store_id: string
        }
        Update: {
          enabled?: boolean
          ends_at?: string
          id?: string
          professional_id?: string
          starts_at?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_service_slots_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "store_service_slots_store_id_professional_id_fkey"
            columns: ["store_id", "professional_id"]
            isOneToOne: false
            referencedRelation: "store_professionals"
            referencedColumns: ["store_id", "id"]
          },
        ]
      }
      store_settings: {
        Row: {
          design: NonNullable<Json>
          id: boolean
          logo_url: string | null
        }
        ComputedFields: never
        Insert: {
          design?: NonNullable<Json>
          id?: boolean
          logo_url?: string | null
        }
        Update: {
          design?: NonNullable<Json>
          id?: boolean
          logo_url?: string | null
        }
        Relationships: []
      }
      store_types: {
        Row: {
          id: string
          label: string
          modules: NonNullable<Json>
          sort: number
        }
        ComputedFields: never
        Insert: {
          id: string
          label: string
          modules?: NonNullable<Json>
          sort?: number
        }
        Update: {
          id?: string
          label?: string
          modules?: NonNullable<Json>
          sort?: number
        }
        Relationships: []
      }
      store_visit_daily: {
        Row: {
          day: string
          store_id: string
          visits: number
        }
        ComputedFields: never
        Insert: {
          day: string
          store_id: string
          visits?: number
        }
        Update: {
          day?: string
          store_id?: string
          visits?: number
        }
        Relationships: [
          {
            foreignKeyName: "store_visit_daily_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      store_visit_sessions: {
        Row: {
          session_token: string
          started_at: string
          store_id: string
        }
        ComputedFields: never
        Insert: {
          session_token: string
          started_at?: string
          store_id: string
        }
        Update: {
          session_token?: string
          started_at?: string
          store_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_visit_sessions_store_id_fkey"
            columns: ["store_id"]
            isOneToOne: false
            referencedRelation: "stores"
            referencedColumns: ["id"]
          },
        ]
      }
      stores: {
        Row: {
          address: string
          admin_access_suspended: boolean
          created_at: string
          design: NonNullable<Json>
          id: string
          legacy_samples: boolean
          logo_path: string
          modules: NonNullable<Json>
          name: string
          product_fields: NonNullable<Json>
          slug: string
          store_type: string
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          admin_access_suspended?: boolean
          created_at?: string
          design?: NonNullable<Json>
          id?: string
          legacy_samples?: boolean
          logo_path?: string
          modules?: NonNullable<Json>
          name: string
          product_fields?: NonNullable<Json>
          slug: string
          store_type?: string
          whatsapp?: string
        }
        Update: {
          address?: string
          admin_access_suspended?: boolean
          created_at?: string
          design?: NonNullable<Json>
          id?: string
          legacy_samples?: boolean
          logo_path?: string
          modules?: NonNullable<Json>
          name?: string
          product_fields?: NonNullable<Json>
          slug?: string
          store_type?: string
          whatsapp?: string
        }
        Relationships: [
          {
            foreignKeyName: "stores_store_type_fkey"
            columns: ["store_type"]
            isOneToOne: false
            referencedRelation: "store_types"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      adjust_variant: {
        Args: { dres: number; dstock: number; v: Json; vid: string }
        Returns: Json
      }
      create_store_order: {
        Args: {
          buyer_name: string
          buyer_phone: string
          order_items: Json
          order_notes?: string
          target: string
        }
        Returns: Json
      }
      get_public_store: {
        Args: { store_slug: string }
        Returns: {
          address: string
          design: Json
          id: string
          legacy_samples: boolean
          logo_path: string
          modules: Json
          name: string
          product_fields: Json
          slug: string
          store_type: string
          whatsapp: string
        }[]
      }
      get_service_availability: {
        Args: { target: string }
        Returns: {
          ends_at: string
          id: string
          professional_id: string
          starts_at: string
        }[]
      }
      get_store_visit_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          month: number
          since: string
          store_id: string
          today: number
          total: number
          week: number
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_master: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_service_store: { Args: { target: string }; Returns: boolean }
      manages_store: { Args: { target: string }; Returns: boolean }
      master_set_store_access: {
        Args: { suspended: boolean; target: string }
        Returns: undefined
      }
      master_set_store_modules: {
        Args: { module_config: Json; target: string; type_id: string }
        Returns: undefined
      }
      master_update_store_contact: {
        Args: {
          administrator_email: string
          contact_phone: string
          target: string
        }
        Returns: undefined
      }
      provision_addressed_store: {
        Args: {
          admin_email: string
          contact_phone: string
          local_address: string
          store_name: string
          store_slug: string
          type_id: string
        }
        Returns: string
      }
      provision_store: {
        Args: {
          admin_email: string
          contact_phone: string
          store_name: string
          store_slug: string
        }
        Returns: string
      }
      provision_typed_store: {
        Args: {
          admin_email: string
          contact_phone: string
          store_name: string
          store_slug: string
          type_id: string
        }
        Returns: string
      }
      public_store_directory: {
        Args: Record<PropertyKey, never>
        Returns: {
          currency: string
          facebook: string
          hero_path: string
          id: string
          instagram: string
          logo_path: string
          name: string
          portfolio_path: string
          slug: string
          store_type: string
          tiktok: string
        }[]
      }
      record_store_sale: {
        Args: { product: string; target: string }
        Returns: undefined
      }
      record_store_visit: {
        Args: { store_slug: string; visit_token: string }
        Returns: undefined
      }
      reserve_service_slot: {
        Args: {
          buyer_name: string
          buyer_phone: string
          selected_slot: string
          target: string
        }
        Returns: Json
      }
      set_service_appointment_status: {
        Args: { appointment_id: string; new_status: string; target: string }
        Returns: undefined
      }
      set_store_order_status: {
        Args: { new_status: string; order_id: string; target: string }
        Returns: undefined
      }
      store_asset_read: { Args: { path: string }; Returns: boolean }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
