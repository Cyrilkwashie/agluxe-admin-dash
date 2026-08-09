export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          full_name: string | null
          role: string
          created_at: string
        }
        Insert: {
          id: string
          full_name?: string | null
          role?: string
          created_at?: string
        }
        Update: {
          id?: string
          full_name?: string | null
          role?: string
          created_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          slug: string
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          slug?: string
          created_at?: string
        }
      }
      products: {
        Row: {
          id: string
          name: string
          slug: string
          sku: string | null
          description: string | null
          category_id: string | null
          cost_price: number | null
          selling_price: number
          discount_price: number | null
          stock_quantity: number
          low_stock_threshold: number
          status: string
          material: string | null
          color: string | null
          size: string | null
          length: string | null
          weight: string | null
          stone_type: string | null
          gender: string | null
          occasion: string | null
          style: string | null
          adjustable: boolean | null
          customizable: boolean | null
          warranty: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          slug: string
          sku?: string | null
          description?: string | null
          category_id?: string | null
          cost_price?: number | null
          selling_price: number
          discount_price?: number | null
          stock_quantity?: number
          low_stock_threshold?: number
          status?: string
          material?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["products"]["Insert"]>
      }
      product_images: {
        Row: {
          id: string
          product_id: string
          storage_path: string
          alt_text: string | null
          sort_order: number
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          storage_path: string
          alt_text?: string | null
          sort_order?: number
          created_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["product_images"]["Insert"]>
      }
      inventory_movements: {
        Row: {
          id: string
          product_id: string
          type: string
          quantity: number
          previous_quantity: number
          new_quantity: number
          reason: string | null
          user_id: string | null
          created_at: string
        }
        Insert: {
          id?: string
          product_id: string
          type: string
          quantity: number
          previous_quantity: number
          new_quantity: number
          reason?: string | null
          user_id?: string | null
          created_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["inventory_movements"]["Insert"]>
      }
      customers: {
        Row: {
          id: string
          name: string
          phone: string | null
          email: string | null
          address: string | null
          city: string | null
          region: string | null
          notes: string | null
          preferred_channel: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          phone?: string | null
          email?: string | null
          address?: string | null
          city?: string | null
          region?: string | null
          notes?: string | null
          preferred_channel?: string | null
          created_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["customers"]["Insert"]>
      }
      orders: {
        Row: {
          id: string
          order_number: string
          customer_id: string | null
          source: string
          status: string
          subtotal: number
          discount: number
          delivery_fee: number
          total: number
          payment_status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          order_number: string
          customer_id?: string | null
          source?: string
          status?: string
          subtotal?: number
          discount?: number
          delivery_fee?: number
          total?: number
          payment_status?: string
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["orders"]["Insert"]>
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          product_id: string | null
          product_name: string
          quantity: number
          unit_price: number
          total: number
        }
        Insert: {
          id?: string
          order_id: string
          product_id?: string | null
          product_name: string
          quantity: number
          unit_price: number
          total: number
        }
        Update: Partial<Database["public"]["Tables"]["order_items"]["Insert"]>
      }
      conversations: {
        Row: {
          id: string
          customer_id: string | null
          channel: string
          status: string
          assigned_to: string | null
          ai_enabled: boolean
          last_message_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          customer_id?: string | null
          channel?: string
          status?: string
          assigned_to?: string | null
          ai_enabled?: boolean
          last_message_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["conversations"]["Insert"]>
      }
      messages: {
        Row: {
          id: string
          conversation_id: string
          sender_type: string
          message_type: string
          content: string | null
          media_url: string | null
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          conversation_id: string
          sender_type: string
          message_type?: string
          content?: string | null
          media_url?: string | null
          metadata?: Json | null
          created_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["messages"]["Insert"]>
      }
      notifications: {
        Row: {
          id: string
          user_id: string | null
          type: string
          title: string
          body: string | null
          read: boolean | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          type: string
          title: string
          body?: string | null
          read?: boolean | null
          created_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["notifications"]["Insert"]>
      }
      business_settings: {
        Row: {
          key: string
          value: Json
          updated_at: string
        }
        Insert: {
          key: string
          value: Json
          updated_at?: string
        }
        Update: Partial<Database["public"]["Tables"]["business_settings"]["Insert"]>
      }
    }
    Views: Record<string, never>
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean }
    }
    Enums: Record<string, never>
  }
}
