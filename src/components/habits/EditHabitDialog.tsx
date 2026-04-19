import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useHabitStore } from '@/store/habitStore'
import type { Habit } from '@/lib/database.types'

const COLOR_OPTIONS = [
  '#2563eb', '#16a34a', '#dc2626', '#9333ea',
  '#ea580c', '#0891b2', '#be185d', '#ca8a04',
]

interface Props {
  habit: Habit
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function EditHabitDialog({ habit, open, onOpenChange }: Props) {
  const [name, setName] = useState(habit.name)
  const [color, setColor] = useState(habit.color)
  const [goal, setGoal] = useState(habit.goal)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const updateHabit = useHabitStore((s) => s.updateHabit)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setLoading(true)
    setError('')
    try {
      await updateHabit(habit.id, name.trim(), color, goal)
      onOpenChange(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update habit')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Habit</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1">
            <Label htmlFor="edit-habit-name">Habit name</Label>
            <Input
              id="edit-habit-name"
              placeholder="e.g. Morning run"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-habit-goal">Monthly goal (days)</Label>
            <Input
              id="edit-habit-goal"
              type="number"
              min={1}
              max={31}
              value={goal}
              onChange={(e) => setGoal(Math.max(1, Math.min(31, parseInt(e.target.value) || 1)))}
            />
          </div>
          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex gap-2 flex-wrap">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`h-8 w-8 rounded-full transition-transform ${
                    color === c ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : ''
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          {error && <p className="text-xs text-red-500">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !name.trim()}>
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
