import { useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useHabitStore } from '@/store/habitStore'
import { useAuthStore } from '@/store/authStore'
import type { Habit } from '@/lib/database.types'
import EditHabitDialog from './EditHabitDialog'

interface Props {
  habit: Habit
  weekDays: string[]
}

export default function HabitCard({ habit, weekDays }: Props) {
  const { logs, toggleLog, deleteHabit } = useHabitStore()
  const user = useAuthStore((s) => s.user)
  const [editOpen, setEditOpen] = useState(false)

  const isCompleted = (date: string) =>
    logs.some((l) => l.habit_id === habit.id && l.completed_date === date)

  const today = new Date().toISOString().split('T')[0]

  const handleToggle = async (date: string) => {
    if (!user) return
    const completed = isCompleted(date)
    await toggleLog(habit.id, user.id, date, completed)
  }

  const dayLabels = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span
            className="h-3 w-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: habit.color }}
          />
          <span className="font-medium text-slate-800 text-sm">{habit.name}</span>
        </div>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-slate-400 hover:text-accent-500"
            onClick={() => setEditOpen(true)}
          >
            <Pencil size={13} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-slate-400 hover:text-red-500"
            onClick={() => deleteHabit(habit.id)}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      </div>
      <EditHabitDialog habit={habit} open={editOpen} onOpenChange={setEditOpen} />

      <div className="flex gap-1.5">
        {weekDays.map((date) => {
          const done = isCompleted(date)
          const isToday = date === today

          return (
            <div key={date} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-xs text-slate-400">{dayLabels[new Date(date + 'T00:00:00').getDay()]}</span>
              <button
                onClick={() => handleToggle(date)}
                title={date}
                className={`h-7 w-full rounded-lg border-2 transition-all ${
                  done
                    ? 'border-transparent'
                    : isToday
                    ? 'border-slate-400 border-dashed'
                    : 'border-slate-200'
                }`}
                style={done ? { backgroundColor: habit.color } : undefined}
              />
            </div>
          )
        })}
      </div>
    </div>
  )
}
