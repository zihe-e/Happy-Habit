export type { TabConfig } from './database.types'
import type { TabConfig } from './database.types'

export type TabId = 'calendar' | 'health' | 'habits' | 'budget' | 'news' | 'stock' | 'mood' | 'logs'

export const DEFAULT_TABS: TabConfig[] = [
  { id: 'calendar', path: '/',       labelKey: 'nav_calendar', iconName: 'Calendar',   enabled: true,  order: 0 },
  { id: 'health',   path: '/health', labelKey: 'nav_health',   iconName: 'Heart',      enabled: true,  order: 1 },
  { id: 'habits',   path: '/habits', labelKey: 'nav_habits',   iconName: 'Star',       enabled: true,  order: 2 },
  { id: 'budget',   path: '/budget', labelKey: 'nav_budget',   iconName: 'DollarSign', enabled: true,  order: 3 },
  { id: 'news',     path: '/news',   labelKey: 'nav_news',     iconName: 'Newspaper',  enabled: true,  order: 4 },
  { id: 'stock',    path: '/stock',  labelKey: 'nav_stock',    iconName: 'TrendingUp', enabled: true,  order: 5 },
  { id: 'mood',     path: '/mood',   labelKey: 'nav_mood',     iconName: 'Smile',      enabled: true,  order: 6 },
  { id: 'logs',     path: '/logs',   labelKey: 'nav_logs',     iconName: 'BookOpen',   enabled: true,  order: 7 },
]

export function mergeTabs(saved: TabConfig[]): TabConfig[] {
  const savedMap = new Map(saved.map((t) => [t.id, t]))
  const merged = DEFAULT_TABS.map((def) => savedMap.get(def.id) ?? def)
  saved.forEach((t) => {
    if (!DEFAULT_TABS.find((d) => d.id === t.id)) merged.push(t)
  })
  return merged.sort((a, b) => a.order - b.order)
}
