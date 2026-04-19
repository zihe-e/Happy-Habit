import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

interface AddMealDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  today: string
  onAdd: (data: {
    name: string
    meal_type: MealType
    calories?: number
    carbs_g?: number
    protein_g?: number
    fat_g?: number
    date: string
    note?: string
  }) => Promise<void>
}

const MEAL_TYPES: { value: MealType; label: string }[] = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
]

export default function AddMealDialog({ open, onOpenChange, today, onAdd }: AddMealDialogProps) {
  const [name, setName] = useState('')
  const [mealType, setMealType] = useState<MealType>('breakfast')
  const [calories, setCalories] = useState('')
  const [carbs, setCarbs] = useState('')
  const [protein, setProtein] = useState('')
  const [fat, setFat] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name) return
    setLoading(true)
    await onAdd({
      name,
      meal_type: mealType,
      date: today,
      calories: calories ? Number(calories) : undefined,
      carbs_g: carbs ? Number(carbs) : undefined,
      protein_g: protein ? Number(protein) : undefined,
      fat_g: fat ? Number(fat) : undefined,
    })
    setLoading(false)
    setName('')
    setCalories('')
    setCarbs('')
    setProtein('')
    setFat('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm mx-4">
        <DialogHeader>
          <DialogTitle>Log Meal</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label htmlFor="meal-name">Food / Meal name</Label>
            <Input
              id="meal-name"
              placeholder="e.g. Oatmeal with banana"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label>Meal type</Label>
            <Select value={mealType} onValueChange={(v) => setMealType(v as MealType)}>
              <SelectTrigger className="mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MEAL_TYPES.map((t) => (
                  <SelectItem key={t.value} value={t.value}>
                    {t.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label htmlFor="meal-calories">Calories (kcal)</Label>
            <Input
              id="meal-calories"
              type="number"
              placeholder="350"
              value={calories}
              onChange={(e) => setCalories(e.target.value)}
              className="mt-1"
            />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <Label className="text-xs">Carbs (g)</Label>
              <Input
                type="number"
                placeholder="45"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Protein (g)</Label>
              <Input
                type="number"
                placeholder="12"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Fat (g)</Label>
              <Input
                type="number"
                placeholder="8"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                className="mt-1"
              />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Saving…' : 'Save Meal'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
