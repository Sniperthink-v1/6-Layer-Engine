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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      categories: {
        Row: {
          created_at: string
          id: string
          name: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      customers: {
        Row: {
          billing_address: string | null
          contact_person: string | null
          created_at: string
          credit_balance: number | null
          credit_limit: number | null
          customer_group: string | null
          customer_id: string
          customer_name: string
          customer_rating: number | null
          customer_type: string | null
          email: string | null
          gstin: string | null
          id: string
          notes: string | null
          pan_number: string | null
          payment_terms: string | null
          phone_number: string | null
          preferred_payment_mode: string | null
          shipping_address: string | null
          state: string | null
          status: string
          updated_at: string
          user_id: string
        }
        Insert: {
          billing_address?: string | null
          contact_person?: string | null
          created_at?: string
          credit_balance?: number | null
          credit_limit?: number | null
          customer_group?: string | null
          customer_id: string
          customer_name: string
          customer_rating?: number | null
          customer_type?: string | null
          email?: string | null
          gstin?: string | null
          id?: string
          notes?: string | null
          pan_number?: string | null
          payment_terms?: string | null
          phone_number?: string | null
          preferred_payment_mode?: string | null
          shipping_address?: string | null
          state?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          billing_address?: string | null
          contact_person?: string | null
          created_at?: string
          credit_balance?: number | null
          credit_limit?: number | null
          customer_group?: string | null
          customer_id?: string
          customer_name?: string
          customer_rating?: number | null
          customer_type?: string | null
          email?: string | null
          gstin?: string | null
          id?: string
          notes?: string | null
          pan_number?: string | null
          payment_terms?: string | null
          phone_number?: string | null
          preferred_payment_mode?: string | null
          shipping_address?: string | null
          state?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      price_list_items: {
        Row: {
          created_at: string
          id: string
          price_list_id: string
          product_id: string
          selling_price: number
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: string
          price_list_id: string
          product_id: string
          selling_price: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          price_list_id?: string
          product_id?: string
          selling_price?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "price_list_items_price_list_id_fkey"
            columns: ["price_list_id"]
            isOneToOne: false
            referencedRelation: "price_lists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "price_list_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      price_lists: {
        Row: {
          created_at: string
          currency: string
          id: string
          is_default: boolean
          name: string
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          currency?: string
          id?: string
          is_default?: boolean
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          currency?: string
          id?: string
          is_default?: boolean
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      price_simulations: {
        Row: {
          cost_components: Json
          cost_discount: Json | null
          cost_overall_gst: number | null
          cost_overall_gst_enabled: boolean | null
          created_at: string
          id: string
          margin_percent: number | null
          product_name: string
          product_sku: string
          raw_materials: Json
          retail_base_price: number | null
          retail_components: Json | null
          retail_discount: Json | null
          retail_gst: number | null
          retail_markup: number | null
          retail_price: number | null
          scope: string
          simulation_name: string
          status: string
          total_cost: number | null
          updated_at: string
          user_id: string
          wholesale_base_price: number | null
          wholesale_components: Json | null
          wholesale_discount: Json | null
          wholesale_gst: number | null
          wholesale_markup: number | null
          wholesale_price: number | null
        }
        Insert: {
          cost_components?: Json
          cost_discount?: Json | null
          cost_overall_gst?: number | null
          cost_overall_gst_enabled?: boolean | null
          created_at?: string
          id?: string
          margin_percent?: number | null
          product_name: string
          product_sku: string
          raw_materials?: Json
          retail_base_price?: number | null
          retail_components?: Json | null
          retail_discount?: Json | null
          retail_gst?: number | null
          retail_markup?: number | null
          retail_price?: number | null
          scope: string
          simulation_name: string
          status?: string
          total_cost?: number | null
          updated_at?: string
          user_id: string
          wholesale_base_price?: number | null
          wholesale_components?: Json | null
          wholesale_discount?: Json | null
          wholesale_gst?: number | null
          wholesale_markup?: number | null
          wholesale_price?: number | null
        }
        Update: {
          cost_components?: Json
          cost_discount?: Json | null
          cost_overall_gst?: number | null
          cost_overall_gst_enabled?: boolean | null
          created_at?: string
          id?: string
          margin_percent?: number | null
          product_name?: string
          product_sku?: string
          raw_materials?: Json
          retail_base_price?: number | null
          retail_components?: Json | null
          retail_discount?: Json | null
          retail_gst?: number | null
          retail_markup?: number | null
          retail_price?: number | null
          scope?: string
          simulation_name?: string
          status?: string
          total_cost?: number | null
          updated_at?: string
          user_id?: string
          wholesale_base_price?: number | null
          wholesale_components?: Json | null
          wholesale_discount?: Json | null
          wholesale_gst?: number | null
          wholesale_markup?: number | null
          wholesale_price?: number | null
        }
        Relationships: []
      }
      products: {
        Row: {
          category: string | null
          category_id: string | null
          cost_components: Json | null
          created_at: string
          description: string | null
          id: string
          name: string
          product_id: string
          product_type: string
          raw_materials: Json | null
          selling_components: Json | null
          status: string
          subcategory_id: string | null
          type: string
          unit_cost: number | null
          unit_price: number | null
          updated_at: string
          user_id: string
          wholesale_price: number | null
        }
        Insert: {
          category?: string | null
          category_id?: string | null
          cost_components?: Json | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          product_id: string
          product_type?: string
          raw_materials?: Json | null
          selling_components?: Json | null
          status?: string
          subcategory_id?: string | null
          type?: string
          unit_cost?: number | null
          unit_price?: number | null
          updated_at?: string
          user_id: string
          wholesale_price?: number | null
        }
        Update: {
          category?: string | null
          category_id?: string | null
          cost_components?: Json | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          product_id?: string
          product_type?: string
          raw_materials?: Json | null
          selling_components?: Json | null
          status?: string
          subcategory_id?: string | null
          type?: string
          unit_cost?: number | null
          unit_price?: number | null
          updated_at?: string
          user_id?: string
          wholesale_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "subcategories"
            referencedColumns: ["id"]
          },
        ]
      }
      subcategories: {
        Row: {
          category_id: string
          created_at: string
          id: string
          name: string
          user_id: string
        }
        Insert: {
          category_id: string
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          category_id?: string
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subcategories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
