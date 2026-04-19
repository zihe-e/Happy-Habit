import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Calendar, Heart, DollarSign, Star, LogOut, User } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { useT } from '@/lib/translations/index'

export default function AppShell() {
  const signOut = useAuthStore((s) => s.signOut)
  const navigate = useNavigate()
  const t = useT()

  const navItems = [
    { to: '/',       label: t('nav_calendar'), icon: Calendar,    exact: true },
    { to: '/health', label: t('nav_health'),   icon: Heart,       exact: false },
    { to: '/habits', label: t('nav_habits'),   icon: Star,        exact: false },
    { to: '/budget', label: t('nav_budget'),   icon: DollarSign,  exact: false },
    { to: '/my',     label: t('nav_my'),       icon: User,        exact: false },
  ]

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex flex-col w-56 bg-white border-r border-slate-200 fixed inset-y-0 left-0 z-10">
        <div className="p-5 border-b border-slate-200">
          <h1 className="text-xl font-bold text-blue-600">Happy Habit</h1>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {navItems.map(({ to, label, icon: Icon, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-600'
                    : 'text-slate-600 hover:bg-slate-100'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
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
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-50">
        <div className="flex">
          {navItems.map(({ to, label, icon: Icon, exact }) => (
            <NavLink
              key={to}
              to={to}
              end={exact}
              className={({ isActive }) =>
                `flex-1 flex flex-col items-center gap-1 py-2.5 text-xs font-medium transition-colors ${
                  isActive ? 'text-blue-600' : 'text-slate-400'
                }`
              }
            >
              <Icon size={20} />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
