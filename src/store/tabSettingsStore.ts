import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import { DEFAULT_TABS, mergeTabs } from '@/lib/tabConfig'
import type { TabConfig } from '@/lib/database.types'

interface TabSettingsState {
  tabs: TabConfig[]
  loading: boolean
  fetchSettings: (userId: string) => Promise<void>
  saveSettings: (userId: string, tabs: TabConfig[]) => Promise<void>
  toggleTab: (userId: string, id: string) => Promise<void>
  reorderTabs: (userId: string, newTabs: TabConfig[]) => Promise<void>
}

export const useTabSettingsStore = create<TabSettingsState>((set, get) => ({
  tabs: DEFAULT_TABS,
  loading: false,

  fetchSettings: async (userId) => {
    set({ loading: true })
    const { data } = await supabase
      .from('app_settings')
      .select('tab_settings')
      .eq('user_id', userId)
      .maybeSingle()

    const saved = data?.tab_settings as TabConfig[] | null
    set({ tabs: saved ? mergeTabs(saved) : DEFAULT_TABS, loading: false })
  },

  saveSettings: async (userId, tabs) => {
    await supabase
      .from('app_settings')
      .upsert(
        { user_id: userId, tab_settings: tabs, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      )
    set({ tabs })
  },

  toggleTab: async (userId, id) => {
    const tabs = get().tabs.map((t) =>
      t.id === id ? { ...t, enabled: !t.enabled } : t
    )
    set({ tabs })
    await get().saveSettings(userId, tabs)
  },

  reorderTabs: async (userId, newTabs) => {
    const reindexed = newTabs.map((t, i) => ({ ...t, order: i }))
    set({ tabs: reindexed })
    await get().saveSettings(userId, reindexed)
  },
}))
