import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { WorkoutLog } from '@/lib/database.types'

interface WorkoutListProps {
  workouts: WorkoutLog[]
  onDelete: (id: string) => void
}

const TYPE_COLORS: Record<string, string> = {
  cardio: 'bg-orange-100 text-orange-600',
  strength: 'bg-blue-100 text-blue-600',
  flexibility: 'bg-green-100 text-green-600',
  other: 'bg-slate-100 text-slate-500',
}

export default function WorkoutList({ workouts, onDelete }: WorkoutListProps) {
  if (workouts.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <p className="text-sm font-semibold text-slate-700 mb-1">Workouts Today</p>
        <p className="text-xs text-slate-400">No workouts logged yet. Tap + Workout to add one.</p>
      </div>
    )
  }

  const totalDuration = workouts.reduce((sum, w) => sum + (w.duration_min ?? 0), 0)
  const totalCalories = workouts.reduce((sum, w) => sum + (w.calories_burned ?? 0), 0)

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-slate-700">Workouts Today</p>
        <span className="text-xs text-slate-400">
          {totalDuration > 0 && `${totalDuration} min`}
          {totalDuration > 0 && totalCalories > 0 && ' · '}
          {totalCalories > 0 && `${totalCalories} kcal`}
        </span>
      </div>
      <div className="space-y-2">
        {workouts.map((workout) => (
          <div key={workout.id} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-1 min-w-0">
              <span
                className={`text-xs font-medium px-2 py-0.5 rounded-full shrink-0 ${TYPE_COLORS[workout.workout_type] ?? TYPE_COLORS.other}`}
              >
                {workout.workout_type}
              </span>
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-700 truncate">{workout.name}</p>
                {(workout.duration_min || workout.calories_burned) && (
                  <p className="text-xs text-slate-400">
                    {workout.duration_min ? `${workout.duration_min} min` : ''}
                    {workout.duration_min && workout.calories_burned ? ' · ' : ''}
                    {workout.calories_burned ? `${workout.calories_burned} kcal` : ''}
                  </p>
                )}
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-slate-300 hover:text-red-400 shrink-0"
              onClick={() => onDelete(workout.id)}
            >
              <Trash2 size={14} />
            </Button>
          </div>
        ))}
      </div>
    </div>
  )
}
