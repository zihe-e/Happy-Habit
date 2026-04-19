import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { useAppSettingsStore } from '@/store/appSettingsStore'
import AppShell from '@/components/AppShell'
import LoginPage from '@/pages/LoginPage'
import SignUpPage from '@/pages/SignUpPage'
import CalendarPage from '@/pages/CalendarPage'
import HealthPage from '@/pages/HealthPage'
import HabitsPage from '@/pages/HabitsPage'
import BudgetPage from '@/pages/BudgetPage'
import MyPage from '@/pages/MyPage'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuthStore()

  if (loading) {
    return (
      <div className="dot-grid min-h-screen flex items-center justify-center">
        <p className="text-slate-400 text-sm">Loading...</p>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

export default function App() {
  const initialize = useAuthStore((s) => s.initialize)
  const user = useAuthStore((s) => s.user)
  const { fetchSettings: fetchAppSettings, fetchExchangeRates } = useAppSettingsStore()

  useEffect(() => {
    initialize()
  }, [initialize])

  useEffect(() => {
    if (!user) return
    fetchAppSettings(user.id).then(() => fetchExchangeRates())
  }, [user, fetchAppSettings, fetchExchangeRates])

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignUpPage />} />
        <Route
          path="/"
          element={
            <RequireAuth>
              <AppShell />
            </RequireAuth>
          }
        >
          <Route index element={<CalendarPage />} />
          <Route path="health" element={<HealthPage />} />
          <Route path="habits" element={<HabitsPage />} />
          <Route path="budget" element={<BudgetPage />} />
          <Route path="my" element={<MyPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
