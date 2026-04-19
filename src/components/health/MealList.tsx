import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { MealLog } from '@/lib/database.types'

interface MealListProps {
  meals: MealLog[]
  onDelete: (id: string) => void
}

const MEAL_ORDER = ['breakfast', 'lunch', 'dinner', 'snack'] as const
const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snack',
}

export default function MealList({ meals, onDelete }: MealListProps) {
  if (meals.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <p className="text-sm font-semibold text-slate-700 mb-1">Meals Today</p>
        <p className="text-xs text-slate-400">No meals logged yet. Tap + Meal to add one.</p>
      </div>
    )
  }

  const grouped = MEAL_ORDER.reduce<Record<string, MealLog[]>>((acc, type) => {
    const group = meals.filter((m) => m.meal_type === type)
    if (group.length > 0) acc[type] = group
    return acc
  }, {})

  const totalCalories = meals.reduce((sum, m) => sum + (m.calories ?? 0), 0)

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-700">Meals Today</p>
        {totalCalories > 0 && (
          <span className="text-xs text-orange-500 font-medium">{totalCalories} kcal total</span>
        )}
      </div>
      {Object.entries(grouped).map(([type, items]) => (
        <div key={type}>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
            {MEAL_LABELS[type]}
          </p>
          <div className="space-y-2">
            {items.map((meal) => (
              <div key={meal.id} className="flex items-center justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-700 truncate">{meal.name}</p>
                  {(meal.calories || meal.carbs_g || meal.protein_g || meal.fat_g) && (
                    <p className="text-xs text-slate-400">
                      {meal.calories ? `${meal.calories} kcal` : ''}
                      {meal.carbs_g ? ` · C ${meal.carbs_g}g` : ''}
                      {meal.protein_g ? ` · P ${meal.protein_g}g` : ''}
                      {meal.fat_g ? ` · F ${meal.fat_g}g` : ''}
                    </p>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-slate-300 hover:text-red-400 shrink-0"
                  onClick={() => onDelete(meal.id)}
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
