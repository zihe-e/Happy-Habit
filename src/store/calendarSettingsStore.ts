import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { CategorySetting } from '@/lib/database.types'

export interface CalendarSettings {
  eventCategories: CategorySetting[]
  taskCategories: CategorySetting[]
}

const DEFAULT_SETTINGS: CalendarSettings = {
  eventCategories: [
    { name: 'Work', color: '#2563eb' },
    { name: 'Personal', color: '#16a34a' },
    { name: 'Health', color: '#dc2626' },
    { name: 'Social', color: '#9333ea' },
    { name: 'Travel', color: '#ea580c' },
    { name: 'Other', color: '#94a3b8' },
  ],
  taskCategories: [
    { name: 'Work', color: '#2563eb' },
    { name: 'Health', color: '#16a34a' },
    { name: 'Finance', color: '#ca8a04' },
    { name: 'Shopping', color: '#ec4899' },
    { name: 'Home', color: '#0891b2' },
    { name: 'Other', color: '#94a3b8' },
  ],
}

interface CalendarSettingsState {
  settings: CalendarSettings
  loading: boolean
  fetchSettings: (userId: string) => Promise<void>
  saveSettings: (userId: string, settings: CalendarSettings) => Promise<void>
}

export const useCalendarSettingsStore = create<CalendarSettingsState>((set) => ({
  settings: DEFAULT_SETTINGS,
  loading: false,

  fetchSettings: async (userId) => {
    set({ loading: true })
    const { data } = await supabase
      .from('calendar_settings')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()

    if (data) {
      set({
        settings: {
          eventCategories: (data.event_categories as CategorySetting[]) ?? DEFAULT_SETTINGS.eventCategories,
          taskCategories: (data.task_categories as CategorySetting[]) ?? DEFAULT_SETTINGS.taskCategories,
        },
        loading: false,
      })
    } else {
      set({ settings: DEFAULT_SETTINGS, loading: false })
    }
  },

  saveSettings: async (userId, settings) => {
    const { error } = await supabase
      .from('calendar_settings')
      .upsert(
        {
          user_id: userId,
          event_categories: settings.eventCategories,
          task_categories: settings.taskCategories,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )
    if (error) throw new Error(error.message)
    set({ settings })
  },
}))
