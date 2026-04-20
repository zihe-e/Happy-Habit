import { Scale, Flame, Droplets, Moon } from 'lucide-react'
import type { WeightLog, MealLog, WorkoutLog, WaterLog, SleepLog } from '@/lib/database.types'

interface SummaryCardsProps {
  todayWeight: WeightLog | null
  todayMeals: MealLog[]
  todayWorkouts: WorkoutLog[]
  todayWater: WaterLog | null
  todaySleep: SleepLog | null
}

export default function SummaryCards({
  todayWeight,
  todayMeals,
  todayWorkouts,
  todayWater,
  todaySleep,
}: SummaryCardsProps) {
  const totalCaloriesIn = todayMeals.reduce((sum, m) => sum + (m.calories ?? 0), 0)
  const totalCaloriesBurned = todayWorkouts.reduce((sum, w) => sum + (w.calories_burned ?? 0), 0)

  const cards = [
    {
      icon: Scale,
      label: 'Weight',
      value: todayWeight ? `${todayWeight.weight_kg} kg` : '—',
      color: 'text-accent-500',
      bg: 'bg-accent-50',
    },
    {
      icon: Flame,
      label: 'Calories',
      value: totalCaloriesIn > 0 ? `${totalCaloriesIn} kcal` : '—',
      sub: totalCaloriesBurned > 0 ? `-${totalCaloriesBurned} burned` : undefined,
      color: 'text-orange-500',
      bg: 'bg-orange-50',
    },
    {
      icon: Droplets,
      label: 'Water',
      value: todayWater ? `${todayWater.cups}/${todayWater.goal_cups}` : '0/8',
      sub: 'cups',
      color: 'text-cyan-500',
      bg: 'bg-cyan-50',
    },
    {
      icon: Moon,
      label: 'Sleep',
      value: todaySleep ? `${todaySleep.hours}h` : '—',
      sub: todaySleep?.quality ? `★ ${todaySleep.quality}/5` : undefined,
      color: 'text-violet-500',
      bg: 'bg-violet-50',
    },
  ]

  return (
    <div className="grid grid-cols-2 gap-3">
      {cards.map(({ icon: Icon, label, value, sub, color, bg }) => (
        <div key={label} className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <div className={`inline-flex p-2 rounded-xl ${bg} mb-2`}>
            <Icon size={16} className={color} />
          </div>
          <p className="text-xs text-slate-400 font-medium">{label}</p>
          <p className="text-lg font-bold text-slate-800 leading-tight">{value}</p>
          {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
        </div>
      ))}
    </div>
  )
}
