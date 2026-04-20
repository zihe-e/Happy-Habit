import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import {
  Calendar, Heart, DollarSign, Star, LogOut, User,
  Newspaper, TrendingUp, Smile, BookOpen, type LucideIcon,
} from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useTabSettingsStore } from '@/store/tabSettingsStore'
import { Button } from '@/components/ui/button'
import { useT, type TranslationKey } from '@/lib/translations/index'

const ICON_MAP: Record<string, LucideIcon> = {
  Calendar,
  Heart,
  Star,
  DollarSign,
  Newspaper,
  TrendingUp,
  Smile,
  BookOpen,
}

export default function AppShell() {
  const signOut = useAuthStore((s) => s.signOut)
  const navigate = useNavigate()
  const t = useT()
  const tabs = useTabSettingsStore((s) => s.tabs)

  const enabledTabs = tabs
    .filter((tab) => tab.enabled)
    .sort((a, b) => a.order - b.order)

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-white border-r border-slate-200 fixed inset-y-0 left-0 z-10">
        <div className="p-5 border-b border-slate-200">
          <h1 className="text-xl font-bold text-accent-600">Happy Habit</h1>
        </div>
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {enabledTabs.map((tab) => {
            const Icon = ICON_MAP[tab.iconName] ?? Calendar
            return (
              <NavLink
                key={tab.id}
                to={tab.path}
                end={tab.path === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-accent-50 text-accent-600'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`
                }
              >
                <Icon size={18} />
                {t(tab.labelKey as TranslationKey)}
              </NavLink>
            )
          })}
          {/* My tab always at bottom */}
          <NavLink
            to="/my"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-accent-50 text-accent-600'
                  : 'text-slate-600 hover:bg-slate-100'
              }`
            }
          >
            <User size={18} />
            {t('nav_my')}
          </NavLink>
        </nav>
        <div className="p-3 border-t border-slate-200">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-slate-500"
            onClick={handleSignOut}
          >
            <LogOut size={16} />
            {t('sign_out')}
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 md:ml-56 pb-20 md:pb-0 overflow-x-hidden">
        <div className="dot-grid min-h-screen w-full overflow-x-hidden">
          <Outlet />
        </div>
      </main>

      {/* Mobile bottom tab bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-50 flex">
        {/* Scrollable enabled tabs */}
        <div className="flex-1 flex overflow-x-auto scrollbar-none">
          {enabledTabs.map((tab) => {
            const Icon = ICON_MAP[tab.iconName] ?? Calendar
            return (
              <NavLink
                key={tab.id}
                to={tab.path}
                end={tab.path === '/'}
                className={({ isActive }) =>
                  `flex-none flex flex-col items-center gap-1 px-3 py-2.5 text-xs font-medium transition-colors min-w-[56px] ${
                    isActive ? 'text-accent-600' : 'text-slate-400'
                  }`
                }
              >
                <Icon size={20} />
                <span className="truncate max-w-[52px]">{t(tab.labelKey as TranslationKey)}</span>
              </NavLink>
            )
          })}
        </div>
        {/* My tab always fixed at right */}
        <NavLink
          to="/my"
          className={({ isActive }) =>
            `flex-none flex flex-col items-center gap-1 px-3 py-2.5 text-xs font-medium transition-colors min-w-[56px] border-l border-slate-200 ${
              isActive ? 'text-accent-600' : 'text-slate-400'
            }`
          }
        >
          <User size={20} />
          <span>{t('nav_my')}</span>
        </NavLink>
      </nav>
    </div>
  )
}
