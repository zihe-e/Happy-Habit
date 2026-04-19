import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

type WorkoutType = 'cardio' | 'strength' | 'flexibility' | 'other'

interface AddWorkoutDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  today: string
  onAdd: (data: {
    name: string
    workout_type: WorkoutType
    duration_min?: number
    calories_burned?: number
    date: string
    note?: string
  }) => Promise<void>
}

const WORKOUT_TYPES: { value: WorkoutType; label: string }[] = [
  { value: 'cardio', label: 'Cardio' },
  { value: 'strength', label: 'Strength' },
  { value: 'flexibility', label: 'Flexibility' },
  { value: 'other', label: 'Other' },
]

export default function AddWorkoutDialog({ open, onOpenChange, today, onAdd }: AddWorkoutDialogProps) {
  const [name, setName] = useState('')
  const [workoutType, setWorkoutType] = useState<WorkoutType>('cardio')
  const [duration, setDuration] = useState('')
  const [calories, setCalories] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name) return
    setLoading(true)
    await onAdd({
      name,
      workout_type: workoutType,
      date: today,
      duration_min: duration ? Number(duration) : undefined,
      calories_burned: calories ? Number(calories) : undefined,
      note: note || undefined,
    })
    setLoading(false)
    setName('')
    setDuration('')
    setCalories('')
    setNote('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm mx-4">
        <DialogHeader>
          <DialogTitle>Log Workout</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label htmlFor="workout-name">Exercise name</Label>
            <Input
              id="workout-name"
              placeholder="e.g. Running, Pull-ups"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label>Type</Label>
            <Select value={workoutType} onValueChange={(v) => setWorkoutType(v as WorkoutType)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {WORKOUT_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label htmlFor="duration">Duration (min)</Label>
              <Input
                id="duration"
                type="number"
                placeholder="30"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="cal-burned">Calories burned</Label>
              <Input
                id="cal-burned"
                type="number"
                placeholder="280"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="workout-note">Note (optional)</Label>
            <Input
              id="workout-note"
              placeholder="Sets, reps, feeling…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Saving…' : 'Save Workout'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
