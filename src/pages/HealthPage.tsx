import { useEffect, useState } from 'react'
import { Scale, UtensilsCrossed, Dumbbell } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useHealthStore } from '@/store/healthStore'
import { useLocale, useT } from '@/lib/translations/index'
import { Button } from '@/components/ui/button'
import SummaryCards from '@/components/health/SummaryCards'
import WeightTrendChart from '@/components/health/WeightTrendChart'
import AddWeightDialog from '@/components/health/AddWeightDialog'
import AddMealDialog from '@/components/health/AddMealDialog'
import AddWorkoutDialog from '@/components/health/AddWorkoutDialog'
import MealList from '@/components/health/MealList'
import WorkoutList from '@/components/health/WorkoutList'
import WaterTracker from '@/components/health/WaterTracker'
import SleepTracker from '@/components/health/SleepTracker'

function getToday() {
  return new Date().toISOString().split('T')[0]
}

export default function HealthPage() {
  const locale = useLocale()
  const t = useT()

  const formatDate = (dateStr: string) =>
    new Date(dateStr + 'T00:00:00').toLocaleDateString(locale, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    })
  const user = useAuthStore((s) => s.user)
  const {
    todayWeight,
    weightHistory,
    todayMeals,
    todayWorkouts,
    todayWater,
    todaySleep,
    loading,
    fetchTodayData,
    fetchWeightHistory,
    addWeightLog,
    addMealLog,
    deleteMealLog,
    addWorkoutLog,
    deleteWorkoutLog,
    upsertWaterLog,
    addSleepLog,
    subscribeRealtime,
  } = useHealthStore()

  const [weightOpen, setWeightOpen] = useState(false)
  const [mealOpen, setMealOpen] = useState(false)
  const [workoutOpen, setWorkoutOpen] = useState(false)

  const today = getToday()

  useEffect(() => {
    if (!user) return
    fetchTodayData(user.id, today)
    fetchWeightHistory(user.id)
    const unsub = subscribeRealtime(user.id, today)
    return unsub
  }, [user, today, fetchTodayData, fetchWeightHistory, subscribeRealtime])

  const handleWaterUpdate = (cups: number) => {
    if (!user) return
    upsertWaterLog(user.id, today, cups, todayWater?.goal_cups ?? 8)
  }

  const handleSleepAdd = (data: { hours: number; quality?: number }) => {
    if (!user) return
    addSleepLog(user.id, { ...data, date: today })
  }

  if (loading && !todayMeals.length && !todayWorkouts.length) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-slate-400 text-sm">Loading…</p>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800">{t('health_title')}</h1>
        <p className="text-sm text-slate-400">{formatDate(today)}</p>
      </div>

      {/* Summary cards */}
      <SummaryCards
        todayWeight={todayWeight}
        todayMeals={todayMeals}
        todayWorkouts={todayWorkouts}
        todayWater={todayWater}
        todaySleep={todaySleep}
      />

      {/* Quick action buttons */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          className="flex-1 gap-1.5 text-sm rounded-xl border-accent-200 text-accent-600 hover:bg-accent-50"
          onClick={() => setMealOpen(true)}
        >
          <UtensilsCrossed size={15} />
          {t('health_meal_btn')}
        </Button>
        <Button
          variant="outline"
          className="flex-1 gap-1.5 text-sm rounded-xl border-orange-200 text-orange-600 hover:bg-orange-50"
          onClick={() => setWorkoutOpen(true)}
        >
          <Dumbbell size={15} />
          {t('health_workout_btn')}
        </Button>
        <Button
          variant="outline"
          className="flex-1 gap-1.5 text-sm rounded-xl border-slate-200 text-slate-600 hover:bg-slate-50"
          onClick={() => setWeightOpen(true)}
        >
          <Scale size={15} />
          {t('health_weight_btn')}
        </Button>
      </div>

      {/* Weight trend chart */}
      <WeightTrendChart weightHistory={weightHistory} />

      {/* Water & Sleep trackers */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <WaterTracker waterLog={todayWater} onUpdate={handleWaterUpdate} />
        <SleepTracker sleepLog={todaySleep} onAdd={handleSleepAdd} />
      </div>

      {/* Meal list */}
      <MealList meals={todayMeals} onDelete={deleteMealLog} />

      {/* Workout list */}
      <WorkoutList workouts={todayWorkouts} onDelete={deleteWorkoutLog} />

      {/* Dialogs */}
      <AddWeightDialog
        open={weightOpen}
        onOpenChange={setWeightOpen}
        today={today}
        onAdd={(data) => {
          if (!user) return Promise.resolve()
          return addWeightLog(user.id, data)
        }}
      />
      <AddMealDialog
        open={mealOpen}
        onOpenChange={setMealOpen}
        today={today}
        onAdd={(data) => {
          if (!user) return Promise.resolve()
          return addMealLog(user.id, data)
        }}
      />
      <AddWorkoutDialog
        open={workoutOpen}
        onOpenChange={setWorkoutOpen}
        today={today}
        onAdd={(data) => {
          if (!user) return Promise.resolve()
          return addWorkoutLog(user.id, data)
        }}
      />
    </div>
  )
}
