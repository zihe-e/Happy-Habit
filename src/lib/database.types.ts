export interface TabConfig {
  id: string
  path: string
  labelKey: string
  iconName: string
  enabled: boolean
  order: number
}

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
          memo: string | null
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
          memo?: string | null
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
          memo?: string | null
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
          type: 'income' | 'expense' | 'deposit' | 'debt' | 'stock'
          date: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          amount: number
          category: string
          description?: string | null
          type: 'income' | 'expense' | 'deposit' | 'debt' | 'stock'
          date: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          amount?: number
          category?: string
          description?: string | null
          type?: 'income' | 'expense' | 'deposit' | 'debt' | 'stock'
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
          deposit_categories: Array<{ name: string; color: string }>
          debt_categories: Array<{ name: string; color: string }>
          stock_categories: Array<{ name: string; color: string }>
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
          deposit_categories?: Array<{ name: string; color: string }>
          debt_categories?: Array<{ name: string; color: string }>
          stock_categories?: Array<{ name: string; color: string }>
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
          deposit_categories?: Array<{ name: string; color: string }>
          debt_categories?: Array<{ name: string; color: string }>
          stock_categories?: Array<{ name: string; color: string }>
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
          memo: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          date: string
          time?: string | null
          color?: string
          memo?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          date?: string
          time?: string | null
          color?: string
          memo?: string | null
          created_at?: string
        }
        Relationships: []
      }
      calendar_settings: {
        Row: {
          id: string
          user_id: string
          event_categories: Array<{ name: string; color: string }>
          task_categories: Array<{ name: string; color: string }>
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          event_categories?: Array<{ name: string; color: string }>
          task_categories?: Array<{ name: string; color: string }>
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          event_categories?: Array<{ name: string; color: string }>
          task_categories?: Array<{ name: string; color: string }>
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      weight_logs: {
        Row: {
          id: string
          user_id: string
          weight_kg: number
          date: string
          note: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          weight_kg: number
          date?: string
          note?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          weight_kg?: number
          date?: string
          note?: string | null
          created_at?: string
        }
        Relationships: []
      }
      meal_logs: {
        Row: {
          id: string
          user_id: string
          name: string
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          calories: number | null
          carbs_g: number | null
          protein_g: number | null
          fat_g: number | null
          date: string
          note: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          calories?: number | null
          carbs_g?: number | null
          protein_g?: number | null
          fat_g?: number | null
          date?: string
          note?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          meal_type?: 'breakfast' | 'lunch' | 'dinner' | 'snack'
          calories?: number | null
          carbs_g?: number | null
          protein_g?: number | null
          fat_g?: number | null
          date?: string
          note?: string | null
          created_at?: string
        }
        Relationships: []
      }
      workout_logs: {
        Row: {
          id: string
          user_id: string
          name: string
          workout_type: 'cardio' | 'strength' | 'flexibility' | 'other'
          duration_min: number | null
          calories_burned: number | null
          date: string
          note: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          workout_type: 'cardio' | 'strength' | 'flexibility' | 'other'
          duration_min?: number | null
          calories_burned?: number | null
          date?: string
          note?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          workout_type?: 'cardio' | 'strength' | 'flexibility' | 'other'
          duration_min?: number | null
          calories_burned?: number | null
          date?: string
          note?: string | null
          created_at?: string
        }
        Relationships: []
      }
      water_logs: {
        Row: {
          id: string
          user_id: string
          date: string
          cups: number
          goal_cups: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date?: string
          cups?: number
          goal_cups?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          cups?: number
          goal_cups?: number
          created_at?: string
        }
        Relationships: []
      }
      sleep_logs: {
        Row: {
          id: string
          user_id: string
          date: string
          hours: number
          quality: number | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date?: string
          hours: number
          quality?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          hours?: number
          quality?: number | null
          created_at?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          id: string
          user_id: string
          language: string
          currency: string
          base_currency: string
          use_exchange_rate: boolean
          accent_color: string
          tab_settings: TabConfig[] | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          language?: string
          currency?: string
          base_currency?: string
          use_exchange_rate?: boolean
          accent_color?: string
          tab_settings?: TabConfig[] | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          language?: string
          currency?: string
          base_currency?: string
          use_exchange_rate?: boolean
          accent_color?: string
          tab_settings?: TabConfig[] | null
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      mood_logs: {
        Row: {
          id: string
          user_id: string
          date: string
          emoji: string
          note: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          emoji: string
          note?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          emoji?: string
          note?: string | null
          created_at?: string
        }
        Relationships: []
      }
      media_logs: {
        Row: {
          id: string
          user_id: string
          title: string
          category: string
          image_url: string | null
          start_date: string | null
          end_date: string | null
          rating: number | null
          memo: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          category: string
          image_url?: string | null
          start_date?: string | null
          end_date?: string | null
          rating?: number | null
          memo?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          category?: string
          image_url?: string | null
          start_date?: string | null
          end_date?: string | null
          rating?: number | null
          memo?: string | null
          created_at?: string
          updated_at?: string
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
export type CalendarSettingsRow = Database['public']['Tables']['calendar_settings']['Row']
export type WeightLog = Database['public']['Tables']['weight_logs']['Row']
export type MealLog = Database['public']['Tables']['meal_logs']['Row']
export type WorkoutLog = Database['public']['Tables']['workout_logs']['Row']
export type WaterLog = Database['public']['Tables']['water_logs']['Row']
export type SleepLog = Database['public']['Tables']['sleep_logs']['Row']
export type AppSettingsRow = Database['public']['Tables']['app_settings']['Row']
export type MoodLog = Database['public']['Tables']['mood_logs']['Row']
export type MediaLog = Database['public']['Tables']['media_logs']['Row']
