import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { BudgetTransaction } from '@/lib/database.types'

interface BudgetState {
  transactions: BudgetTransaction[]
  loading: boolean
  fetchTransactions: (userId: string) => Promise<void>
  addTransaction: (
    userId: string,
    data: {
      amount: number
      category: string
      description: string
      type: 'income' | 'expense' | 'deposit' | 'debt' | 'stock'
      date: string
    }
  ) => Promise<void>
  updateTransaction: (
    id: string,
    data: {
      amount: number
      category: string
      description: string
      type: 'income' | 'expense' | 'deposit' | 'debt' | 'stock'
      date: string
    }
  ) => Promise<void>
  deleteTransaction: (id: string) => Promise<void>
  subscribeRealtime: (userId: string) => () => void
}

export const useBudgetStore = create<BudgetState>((set, get) => ({
  transactions: [],
  loading: false,

  fetchTransactions: async (userId) => {
    set({ loading: true })
    const { data } = await supabase
      .from('budget_transactions')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })
    set({ transactions: data ?? [], loading: false })
  },

  addTransaction: async (userId, txData) => {
    const { data } = await supabase
      .from('budget_transactions')
      .insert({ user_id: userId, ...txData })
      .select()
      .single()
    if (data) {
      set((state) => ({ transactions: [data, ...state.transactions] }))
    }
  },

  updateTransaction: async (id, txData) => {
    const { data } = await supabase
      .from('budget_transactions')
      .update(txData)
      .eq('id', id)
      .select()
      .single()
    if (data) {
      set((state) => ({
        transactions: state.transactions.map((t) => (t.id === id ? data : t)),
      }))
    }
  },

  deleteTransaction: async (id) => {
    await supabase.from('budget_transactions').delete().eq('id', id)
    set((state) => ({
      transactions: state.transactions.filter((t) => t.id !== id),
    }))
  },

  subscribeRealtime: (userId) => {
    const channel = supabase
      .channel('budget-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'budget_transactions',
          filter: `user_id=eq.${userId}`,
        },
        () => get().fetchTransactions(userId)
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  },
}))
