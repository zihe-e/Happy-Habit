export interface Database {
  __InternalSupabase: {
    PostgrestVersion: '12'
  }
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          email: string | null
          created_at: string
        }
        Insert: {
          id: string
          email?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          email?: string | null
          created_at?: string
        }
        Relationships: []
      }
      todos: {
        Row: {
          id: string
          user_id: string
          title: string
          completed: boolean
          due_date: string | null
          created_at: string
          priority: 'high' | 'medium' | 'low' | null
          repeat: 'daily' | 'weekly' | 'monthly' | 'none' | null
          category: string | null
          cost: number | null
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          completed?: boolean
          due_date?: string | null
          created_at?: string
          priority?: 'high' | 'medium' | 'low' | null
          repeat?: 'daily' | 'weekly' | 'monthly' | 'none' | null
          category?: string | null
          cost?: number | null
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          completed?: boolean
          due_date?: string | null
          created_at?: string
          priority?: 'high' | 'medium' | 'low' | null
          repeat?: 'daily' | 'weekly' | 'monthly' | 'none' | null
          category?: string | null
          cost?: number | null
        }
        Relationships: []
      }
      habits: {
        Row: {
          id: string
          user_id: string
          name: string
          color: string
          goal: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          color?: string
          goal?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          color?: string
          goal?: number
          created_at?: string
        }
        Relationships: []
      }
      habit_logs: {
        Row: {
          id: string
          habit_id: string
          user_id: string
          completed_date: string
        }
        Insert: {
          id?: string
          habit_id: string
          user_id: string
          completed_date: string
        }
        Update: {
          id?: string
          habit_id?: string
          user_id?: string
          completed_date?: string
        }
        Relationships: []
      }
      budget_transactions: {
        Row: {
          id: string
          user_id: string
          amount: number
          category: string
          description: string | null
          type: 'income' | 'expense'
          date: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          amount: number
          category: string
          description?: string | null
          type: 'income' | 'expense'
          date: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          amount?: number
          category?: string
          description?: string | null
          type?: 'income' | 'expense'
          date?: string
          created_at?: string
        }
        Relationships: []
      }
      budget_settings: {
        Row: {
          id: string
          user_id: string
          expense_categories: Array<{ name: string; color: string }>
          income_categories: Array<{ name: string; color: string }>
          monthly_limit: number | null
          currency_symbol: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          expense_categories?: Array<{ name: string; color: string }>
          income_categories?: Array<{ name: string; color: string }>
          monthly_limit?: number | null
          currency_symbol?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          expense_categories?: Array<{ name: string; color: string }>
          income_categories?: Array<{ name: string; color: string }>
          monthly_limit?: number | null
          currency_symbol?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      calendar_events: {
        Row: {
          id: string
          user_id: string
          title: string
          date: string
          time: string | null
          color: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          date: string
          time?: string | null
          color?: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          date?: string
          time?: string | null
          color?: string
          created_at?: string
        }
        Relationships: []
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}

export type Profile = Database['public']['Tables']['profiles']['Row']
export type Todo = Database['public']['Tables']['todos']['Row']
export type Habit = Database['public']['Tables']['habits']['Row']
export type HabitLog = Database['public']['Tables']['habit_logs']['Row']
export type BudgetTransaction = Database['public']['Tables']['budget_transactions']['Row']
export type CalendarEvent = Database['public']['Tables']['calendar_events']['Row']
export type CategorySetting = { name: string; color: string }
export type BudgetSettingsRow = Database['public']['Tables']['budget_settings']['Row']
