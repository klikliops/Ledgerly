// Hand-written to match supabase/migrations/*.sql.
// Once the project is linked, prefer regenerating with:
//   npm run gen:types
// which overwrites this file from the live schema.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type AppRole = 'admin' | 'user'
export type SubscriptionStatus = 'trialing' | 'active_vip' | 'expired' | 'canceled'
export type OrderStatus = 'pending' | 'completed' | 'cancelled'
export type PaymentMode = 'cash' | 'digital_wallet' | 'bank_transfer' | 'credit'
export type PaymentStatus = 'paid' | 'unpaid'

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string
          role: AppRole
          subscription_status: SubscriptionStatus
          trial_ends_at: string
          created_at: string
        }
        Insert: {
          id: string
          email: string
          role?: AppRole
          subscription_status?: SubscriptionStatus
          trial_ends_at?: string
          created_at?: string
        }
        Update: {
          id?: string
          email?: string
          role?: AppRole
          subscription_status?: SubscriptionStatus
          trial_ends_at?: string
          created_at?: string
        }
        Relationships: []
      }
      raw_materials: {
        Row: {
          id: string
          user_id: string
          name: string
          unit_of_measure: string
          unit_cost: number
          stock_quantity: number
          reorder_threshold: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          unit_of_measure: string
          unit_cost?: number
          stock_quantity?: number
          reorder_threshold?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          unit_of_measure?: string
          unit_cost?: number
          stock_quantity?: number
          reorder_threshold?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'raw_materials_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
      finished_products: {
        Row: {
          id: string
          user_id: string
          name: string
          selling_price: number
          stock_quantity: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          selling_price?: number
          stock_quantity?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          selling_price?: number
          stock_quantity?: number
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'finished_products_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
      bill_of_materials: {
        Row: {
          id: string
          finished_product_id: string
          raw_material_id: string
          quantity_required: number
          created_at: string
        }
        Insert: {
          id?: string
          finished_product_id: string
          raw_material_id: string
          quantity_required: number
          created_at?: string
        }
        Update: {
          id?: string
          finished_product_id?: string
          raw_material_id?: string
          quantity_required?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'bill_of_materials_finished_product_id_fkey'
            columns: ['finished_product_id']
            referencedRelation: 'finished_products'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'bill_of_materials_raw_material_id_fkey'
            columns: ['raw_material_id']
            referencedRelation: 'raw_materials'
            referencedColumns: ['id']
          }
        ]
      }
      orders: {
        Row: {
          id: string
          user_id: string
          customer_name: string
          order_status: OrderStatus
          payment_mode: PaymentMode
          payment_status: PaymentStatus
          total_amount: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          customer_name: string
          order_status?: OrderStatus
          payment_mode?: PaymentMode
          payment_status?: PaymentStatus
          total_amount?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          customer_name?: string
          order_status?: OrderStatus
          payment_mode?: PaymentMode
          payment_status?: PaymentStatus
          total_amount?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'orders_user_id_fkey'
            columns: ['user_id']
            referencedRelation: 'profiles'
            referencedColumns: ['id']
          }
        ]
      }
      order_items: {
        Row: {
          id: string
          order_id: string
          finished_product_id: string
          quantity_sold: number
          unit_price: number
          subtotal: number
          created_at: string
        }
        Insert: {
          id?: string
          order_id: string
          finished_product_id: string
          quantity_sold: number
          unit_price: number
          created_at?: string
        }
        Update: {
          id?: string
          order_id?: string
          finished_product_id?: string
          quantity_sold?: number
          unit_price?: number
          created_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'order_items_order_id_fkey'
            columns: ['order_id']
            referencedRelation: 'orders'
            referencedColumns: ['id']
          },
          {
            foreignKeyName: 'order_items_finished_product_id_fkey'
            columns: ['finished_product_id']
            referencedRelation: 'finished_products'
            referencedColumns: ['id']
          }
        ]
      }
    }
    Views: {
      v_finished_product_unit_cost: {
        Row: {
          finished_product_id: string
          user_id: string
          unit_cost: number
        }
        Relationships: []
      }
      v_order_item_profit: {
        Row: {
          order_item_id: string
          user_id: string
          order_id: string
          finished_product_id: string
          quantity_sold: number
          unit_price: number
          revenue: number
          cost_of_goods: number
          gross_profit: number
        }
        Relationships: []
      }
      v_user_profit_summary: {
        Row: {
          user_id: string
          completed_orders: number
          total_revenue: number
          total_cost_of_goods: number
          total_gross_profit: number
        }
        Relationships: []
      }
    }
    Functions: {
      is_admin: {
        Args: Record<string, never>
        Returns: boolean
      }
      has_active_access: {
        Args: { p_user_id: string }
        Returns: boolean
      }
      admin_set_subscription_status: {
        Args: { p_user_id: string; p_status: SubscriptionStatus }
        Returns: Database['public']['Tables']['profiles']['Row']
      }
    }
    Enums: {
      app_role: AppRole
      subscription_status: SubscriptionStatus
      order_status: OrderStatus
      payment_mode: PaymentMode
      payment_status: PaymentStatus
    }
  }
}
