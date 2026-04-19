import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { CategorySetting } from '@/lib/database.types'

export interface BudgetSettings {
  expenseCategories: CategorySetting[]
  incomeCategories: CategorySetting[]
  depositCategories: CategorySetting[]
  debtCategories: CategorySetting[]
  stockCategories: CategorySetting[]
  monthlyLimit: number | null
  currencySymbol: string
}

const DEFAULT_SETTINGS: BudgetSettings = {
  expenseCategories: [
    { name: 'Food', color: '#f97316' },
    { name: 'Transport', color: '#3b82f6' },
    { name: 'Shopping', color: '#ec4899' },
    { name: 'Bills', color: '#8b5cf6' },
    { name: 'Health', color: '#22c55e' },
    { name: 'Entertainment', color: '#eab308' },
    { name: 'Other', color: '#94a3b8' },
  ],
  incomeCategories: [
    { name: 'Salary', color: '#16a34a' },
    { name: 'Freelance', color: '#0891b2' },
    { name: 'Gift', color: '#be185d' },
    { name: 'Investment', color: '#ca8a04' },
    { name: 'Other', color: '#94a3b8' },
  ],
  depositCategories: [
    { name: 'Savings', color: '#3b82f6' },
    { name: 'Emergency Fund', color: '#0891b2' },
    { name: 'Fixed Deposit', color: '#14b8a6' },
    { name: 'Other', color: '#94a3b8' },
  ],
  debtCategories: [
    { name: 'Credit Card', color: '#f97316' },
    { name: 'Loan', color: '#ef4444' },
    { name: 'Mortgage', color: '#dc2626' },
    { name: 'Other', color: '#94a3b8' },
  ],
  stockCategories: [
    { name: 'Stocks', color: '#8b5cf6' },
    { name: 'ETF', color: '#a855f7' },
    { name: 'Crypto', color: '#7c3aed' },
    { name: 'Mutual Fund', color: '#6d28d9' },
    { name: 'Other', color: '#94a3b8' },
  ],
  monthlyLimit: null,
  currencySymbol: '$',
}

interface BudgetSettingsState {
  settings: BudgetSettings
  loading: boolean
  fetchSettings: (userId: string) => Promise<void>
  saveSettings: (userId: string, settings: BudgetSettings) => Promise<void>
}

export const useBudgetSettingsStore = create<BudgetSettingsState>((set) => ({
  settings: DEFAULT_SETTINGS,
  loading: false,

  fetchSettings: async (userId) => {
    set({ loading: true })
    const { data } = await supabase
      .from('budget_settings')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()

    if (data) {
      set({
        settings: {
          expenseCategories: (data.expense_categories as CategorySetting[]) ?? DEFAULT_SETTINGS.expenseCategories,
          incomeCategories: (data.income_categories as CategorySetting[]) ?? DEFAULT_SETTINGS.incomeCategories,
          depositCategories: (data.deposit_categories as CategorySetting[]) ?? DEFAULT_SETTINGS.depositCategories,
          debtCategories: (data.debt_categories as CategorySetting[]) ?? DEFAULT_SETTINGS.debtCategories,
          stockCategories: (data.stock_categories as CategorySetting[]) ?? DEFAULT_SETTINGS.stockCategories,
          monthlyLimit: data.monthly_limit,
          currencySymbol: data.currency_symbol ?? '$',
        },
        loading: false,
      })
    } else {
      set({ settings: DEFAULT_SETTINGS, loading: false })
    }
  },

  saveSettings: async (userId, settings) => {
    const { error } = await supabase
      .from('budget_settings')
      .upsert(
        {
          user_id: userId,
          expense_categories: settings.expenseCategories,
          income_categories: settings.incomeCategories,
          deposit_categories: settings.depositCategories,
          debt_categories: settings.debtCategories,
          stock_categories: settings.stockCategories,
          monthly_limit: settings.monthlyLimit,
          currency_symbol: settings.currencySymbol,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )
    if (error) throw new Error(error.message)
    set({ settings })
  },
}))
