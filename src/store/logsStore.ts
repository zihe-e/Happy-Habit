import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { MediaLog } from '@/lib/database.types'

interface LogsState {
  mediaLogs: MediaLog[]
  loading: boolean
  fetchLogs: (userId: string) => Promise<void>
  addLog: (
    userId: string,
    data: {
      title: string
      category: string
      image_url: string | null
      start_date: string | null
      end_date: string | null
      rating: number | null
      memo: string | null
    }
  ) => Promise<void>
  updateLog: (
    id: string,
    data: {
      title: string
      category: string
      image_url: string | null
      start_date: string | null
      end_date: string | null
      rating: number | null
      memo: string | null
    }
  ) => Promise<void>
  deleteLog: (id: string, imageUrl: string | null) => Promise<void>
  uploadImage: (userId: string, file: File) => Promise<string | null>
  subscribeRealtime: (userId: string) => () => void
}

export const useLogsStore = create<LogsState>((set, get) => ({
  mediaLogs: [],
  loading: false,

  fetchLogs: async (userId) => {
    set({ loading: true })
    const { data } = await supabase
      .from('media_logs')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
    set({ mediaLogs: data ?? [], loading: false })
  },

  addLog: async (userId, logData) => {
    const { data } = await supabase
      .from('media_logs')
      .insert({ user_id: userId, ...logData })
      .select()
      .single()
    if (data) {
      set((s) => ({ mediaLogs: [data, ...s.mediaLogs] }))
    }
  },

  updateLog: async (id, logData) => {
    const { data } = await supabase
      .from('media_logs')
      .update({ ...logData, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (data) {
      set((s) => ({
        mediaLogs: s.mediaLogs.map((l) => (l.id === id ? data : l)),
      }))
    }
  },

  deleteLog: async (id, imageUrl) => {
    if (imageUrl) {
      const path = imageUrl.split('/media-logs/')[1]
      if (path) await supabase.storage.from('media-logs').remove([path])
    }
    await supabase.from('media_logs').delete().eq('id', id)
    set((s) => ({ mediaLogs: s.mediaLogs.filter((l) => l.id !== id) }))
  },

  uploadImage: async (userId, file) => {
    const ext = file.name.split('.').pop()
    const path = `${userId}/${Date.now()}.${ext}`
    const { error } = await supabase.storage
      .from('media-logs')
      .upload(path, file, { upsert: true })
    if (error) return null
    const { data } = supabase.storage.from('media-logs').getPublicUrl(path)
    return data.publicUrl
  },

  subscribeRealtime: (userId) => {
    const channel = supabase
      .channel('logs-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'media_logs', filter: `user_id=eq.${userId}` },
        () => get().fetchLogs(userId)
      )
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  },
}))
