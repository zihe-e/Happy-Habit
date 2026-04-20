import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { CalendarEvent } from '@/lib/database.types'

interface CalendarState {
  events: CalendarEvent[]
  loading: boolean
  fetchEvents: (userId: string) => Promise<void>
  addEvent: (
    userId: string,
    data: { title: string; date: string; time?: string; color?: string; memo?: string }
  ) => Promise<void>
  updateEvent: (
    id: string,
    data: { title: string; date: string; time?: string; color?: string; memo?: string }
  ) => Promise<void>
  deleteEvent: (id: string) => Promise<void>
  subscribeRealtime: (userId: string) => () => void
}

export const useCalendarStore = create<CalendarState>((set, get) => ({
  events: [],
  loading: false,

  fetchEvents: async (userId) => {
    set({ loading: true })
    const { data } = await supabase
      .from('calendar_events')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: true })
    set({ events: data ?? [], loading: false })
  },

  addEvent: async (userId, eventData) => {
    const { data } = await supabase
      .from('calendar_events')
      .insert({
        user_id: userId,
        title: eventData.title,
        date: eventData.date,
        time: eventData.time ?? null,
        color: eventData.color ?? '#2563eb',
        memo: eventData.memo ?? null,
      })
      .select()
      .single()
    if (data) {
      set((state) => ({ events: [...state.events, data] }))
    }
  },

  updateEvent: async (id, eventData) => {
    const { data } = await supabase
      .from('calendar_events')
      .update({
        title: eventData.title,
        date: eventData.date,
        time: eventData.time ?? null,
        color: eventData.color ?? '#2563eb',
        memo: eventData.memo ?? null,
      })
      .eq('id', id)
      .select()
      .single()
    if (data) {
      set((state) => ({ events: state.events.map((e) => (e.id === id ? data : e)) }))
    }
  },

  deleteEvent: async (id) => {
    await supabase.from('calendar_events').delete().eq('id', id)
    set((state) => ({ events: state.events.filter((e) => e.id !== id) }))
  },

  subscribeRealtime: (userId) => {
    const channel = supabase
      .channel('calendar-realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'calendar_events',
          filter: `user_id=eq.${userId}`,
        },
        () => get().fetchEvents(userId)
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  },
}))
