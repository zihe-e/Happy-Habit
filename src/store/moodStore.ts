import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { MoodLog } from '@/lib/database.types'

interface MoodState {
  moodLogs: MoodLog[]
  loading: boolean
  fetchLogs: (userId: string, year: number, month: number) => Promise<void>
  upsertMoodLog: (userId: string, date: string, emoji: string, note: string) => Promise<void>
  deleteMoodLog: (id: string) => Promise<void>
  subscribeRealtime: (userId: string) => () => void
}

export const useMoodStore = create<MoodState>((set, get) => ({
  moodLogs: [],
  loading: false,

  fetchLogs: async (userId, year, month) => {
    set({ loading: true })
    const start = `${year}-${String(month).padStart(2, '0')}-01`
    const end = `${year}-${String(month).padStart(2, '0')}-31`
    const { data } = await supabase
      .from('mood_logs')
      .select('*')
      .eq('user_id', userId)
      .gte('date', start)
      .lte('date', end)
      .order('date', { ascending: true })
    set({ moodLogs: data ?? [], loading: false })
  },

  upsertMoodLog: async (userId, date, emoji, note) => {
    const { data } = await supabase
      .from('mood_logs')
      .upsert(
        { user_id: userId, date, emoji, note: note || null },
        { onConflict: 'user_id,date' }
      )
      .select()
      .single()
    if (data) {
      set((s) => {
        const existing = s.moodLogs.findIndex((l) => l.date === date)
        if (existing >= 0) {
          const updated = [...s.moodLogs]
          updated[existing] = data
          return { moodLogs: updated }
        }
        return { moodLogs: [...s.moodLogs, data].sort((a, b) => a.date.localeCompare(b.date)) }
      })
    }
  },

  deleteMoodLog: async (id) => {
    await supabase.from('mood_logs').delete().eq('id', id)
    set((s) => ({ moodLogs: s.moodLogs.filter((l) => l.id !== id) }))
  },

  subscribeRealtime: (userId) => {
    const channel = supabase
      .channel('mood-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'mood_logs', filter: `user_id=eq.${userId}` },
        () => {
          const now = new Date()
          get().fetchLogs(userId, now.getFullYear(), now.getMonth() + 1)
        }
      )
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  },
}))
