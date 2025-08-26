import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.REACT_APP_SUPABASE_URL || ''
const supabaseKey = process.env.REACT_APP_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseKey)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          name: string
          email: string
          phone: string | null
          avatar_url: string | null
          status: 'active' | 'inactive' | 'blocked'
          total_spent: number
          loyalty_points: number
          last_login: string | null
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          email: string
          phone?: string | null
          avatar_url?: string | null
          status?: 'active' | 'inactive' | 'blocked'
          total_spent?: number
          loyalty_points?: number
          last_login?: string | null
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          email?: string
          phone?: string | null
          avatar_url?: string | null
          status?: 'active' | 'inactive' | 'blocked'
          total_spent?: number
          loyalty_points?: number
          last_login?: string | null
          notes?: string | null
          created_at?: string
        }
      }
      products: {
        Row: {
          id: string
          name: string
          type: 'giftcard' | 'subscription'
          price: number
          validity_days: number
          category: string
          description: string | null
          image_url: string | null
          stock_quantity: number
          is_active: boolean
          discount_percentage: number
          tags: string[] | null
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          type: 'giftcard' | 'subscription'
          price: number
          validity_days: number
          category?: string
          description?: string | null
          image_url?: string | null
          stock_quantity?: number
          is_active?: boolean
          discount_percentage?: number
          tags?: string[] | null
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: 'giftcard' | 'subscription'
          price?: number
          validity_days?: number
          category?: string
          description?: string | null
          image_url?: string | null
          stock_quantity?: number
          is_active?: boolean
          discount_percentage?: number
          tags?: string[] | null
          created_at?: string
        }
      }
      orders: {
        Row: {
          id: string
          user_id: string
          product_id: string
          purchase_date: string
          expiry_date: string
          status: 'active' | 'expired' | 'renewed'
          payment_status: 'pending' | 'completed' | 'failed' | 'refunded'
          payment_method: string | null
          transaction_id: string | null
          discount_applied: number
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          product_id: string
          purchase_date?: string
          expiry_date: string
          status?: 'active' | 'expired' | 'renewed'
          payment_status?: 'pending' | 'completed' | 'failed' | 'refunded'
          payment_method?: string | null
          transaction_id?: string | null
          discount_applied?: number
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          product_id?: string
          purchase_date?: string
          expiry_date?: string
          status?: 'active' | 'expired' | 'renewed'
          payment_status?: 'pending' | 'completed' | 'failed' | 'refunded'
          payment_method?: string | null
          transaction_id?: string | null
          discount_applied?: number
          notes?: string | null
          created_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          description: string | null
          icon: string | null
          is_active: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          icon?: string | null
          is_active?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          icon?: string | null
          is_active?: boolean
          created_at?: string
        }
      }
      discounts: {
        Row: {
          id: string
          code: string
          name: string
          description: string | null
          type: 'percentage' | 'fixed_amount'
          value: number
          minimum_order_amount: number
          usage_limit: number | null
          used_count: number
          is_active: boolean
          valid_from: string
          valid_until: string | null
          created_at: string
        }
        Insert: {
          id?: string
          code: string
          name: string
          description?: string | null
          type: 'percentage' | 'fixed_amount'
          value: number
          minimum_order_amount?: number
          usage_limit?: number | null
          used_count?: number
          is_active?: boolean
          valid_from?: string
          valid_until?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          code?: string
          name?: string
          description?: string | null
          type?: 'percentage' | 'fixed_amount'
          value?: number
          minimum_order_amount?: number
          usage_limit?: number | null
          used_count?: number
          is_active?: boolean
          valid_from?: string
          valid_until?: string | null
          created_at?: string
        }
      }
      campaigns: {
        Row: {
          id: string
          name: string
          type: 'email' | 'sms'
          template_id: string | null
          subject: string | null
          content: string
          status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'paused' | 'cancelled'
          target_audience: any | null
          scheduled_at: string | null
          sent_at: string | null
          total_recipients: number
          successful_sends: number
          failed_sends: number
          open_rate: number
          click_rate: number
          created_by: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          type: 'email' | 'sms'
          template_id?: string | null
          subject?: string | null
          content: string
          status?: 'draft' | 'scheduled' | 'sending' | 'sent' | 'paused' | 'cancelled'
          target_audience?: any | null
          scheduled_at?: string | null
          sent_at?: string | null
          total_recipients?: number
          successful_sends?: number
          failed_sends?: number
          open_rate?: number
          click_rate?: number
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: 'email' | 'sms'
          template_id?: string | null
          subject?: string | null
          content?: string
          status?: 'draft' | 'scheduled' | 'sending' | 'sent' | 'paused' | 'cancelled'
          target_audience?: any | null
          scheduled_at?: string | null
          sent_at?: string | null
          total_recipients?: number
          successful_sends?: number
          failed_sends?: number
          open_rate?: number
          click_rate?: number
          created_by?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      email_templates: {
        Row: {
          id: string
          name: string
          subject: string
          content: string
          template_type: 'welcome' | 'renewal_reminder' | 'expiry_alert' | 'promotional' | 'custom'
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          subject: string
          content: string
          template_type: 'welcome' | 'renewal_reminder' | 'expiry_alert' | 'promotional' | 'custom'
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          subject?: string
          content?: string
          template_type?: 'welcome' | 'renewal_reminder' | 'expiry_alert' | 'promotional' | 'custom'
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      sms_templates: {
        Row: {
          id: string
          name: string
          content: string
          template_type: 'welcome' | 'renewal_reminder' | 'expiry_alert' | 'promotional' | 'custom'
          is_active: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          name: string
          content: string
          template_type: 'welcome' | 'renewal_reminder' | 'expiry_alert' | 'promotional' | 'custom'
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          name?: string
          content?: string
          template_type?: 'welcome' | 'renewal_reminder' | 'expiry_alert' | 'promotional' | 'custom'
          is_active?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}