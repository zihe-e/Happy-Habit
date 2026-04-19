import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { Habit, HabitLog } from '@/lib/database.types'

interface HabitState {
  habits: Habit[]
  logs: HabitLog[]
  loading: boolean
  lastRange: { userId: string; from: string; to: string } | null
  fetchHabits: (userId: string) => Promise<void>
  fetchLogs: (userId: string, fromDate: string, toDate: string) => Promise<void>
  addHabit: (userId: string, name: string, color: string, goal: number) => Promise<void>
  updateHabit: (id: string, name: string, color: string, goal: number) => Promise<void>
  deleteHabit: (id: string) => Promise<void>
  toggleLog: (habitId: string, userId: string, date: string, completed: boolean) => Promise<void>
  subscribeRealtime: (userId: string) => () => void
}

export const useHabitStore = create<HabitState>((set, get) => ({
  habits: [],
  logs: [],
  loading: false,
  lastRange: null,

  fetchHabits: async (userId) => {
    set({ loading: true })
    const { data } = await supabase
      .from('habits')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
    set({ habits: data ?? [], loading: false })
  },

  fetchLogs: async (userId, fromDate, toDate) => {
    set({ lastRange: { userId, from: fromDate, to: toDate } })
    const { data } = await supabase
      .from('habit_logs')
      .select('*')
      .eq('user_id', userId)
      .gte('completed_date', fromDate)
      .lte('completed_date', toDate)
    set({ logs: data ?? [] })
  },

  addHabit: async (userId, name, color, goal) => {
    const { data, error } = await supabase
      .from('habits')
      .insert({ user_id: userId, name, color, goal })
      .select()
      .single()
    if (error) throw new Error(error.message)
    if (data) {
      set((state) => ({ habits: [...state.habits, data] }))
    }
  },

  updateHabit: async (id, name, color, goal) => {
    const { data, error } = await supabase
      .from('habits')
      .update({ name, color, goal })
      .eq('id', id)
      .select()
      .single()
    if (error) throw new Error(error.message)
    if (data) {
      set((state) => ({ habits: state.habits.map((h) => (h.id === id ? data : h)) }))
    }
  },

  deleteHabit: async (id) => {
    await supabase.from('habits').delete().eq('id', id)
    set((state) => ({
      habits: state.habits.filter((h) => h.id !== id),
      logs: state.logs.filter((l) => l.habit_id !== id),
    }))
  },

  toggleLog: async (habitId, userId, date, completed) => {
    if (completed) {
      await supabase.from('habit_logs').delete().eq('habit_id', habitId).eq('completed_date', date)
      set((state) => ({
        logs: state.logs.filter((l) => !(l.habit_id === habitId && l.completed_date === date)),
      }))
    } else {
      const { data } = await supabase
        .from('habit_logs')
        .insert({ habit_id: habitId, user_id: userId, completed_date: date })
        .select()
        .single()
      if (data) {
        set((state) => ({ logs: [...state.logs, data] }))
      }
    }
  },

  subscribeRealtime: (userId) => {
    const habitsChannel = supabase
      .channel('habits-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'habits', filter: `user_id=eq.${userId}` },
        () => get().fetchHabits(userId)
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'habit_logs', filter: `user_id=eq.${userId}` },
        () => {
          const { lastRange } = get()
          if (lastRange) {
            get().fetchLogs(lastRange.userId, lastRange.from, lastRange.to)
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(habitsChannel)
    }
  },
}))
