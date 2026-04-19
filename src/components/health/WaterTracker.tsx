import { Droplets, Plus, Minus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { WaterLog } from '@/lib/database.types'

interface WaterTrackerProps {
  waterLog: WaterLog | null
  onUpdate: (cups: number) => void
}

export default function WaterTracker({ waterLog, onUpdate }: WaterTrackerProps) {
  const cups = waterLog?.cups ?? 0
  const goal = waterLog?.goal_cups ?? 8
  const pct = Math.min((cups / goal) * 100, 100)

  const handleAdd = () => onUpdate(cups + 1)
  const handleRemove = () => onUpdate(Math.max(0, cups - 1))

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Droplets size={16} className="text-cyan-500" />
          <p className="text-sm font-semibold text-slate-700">Water Intake</p>
        </div>
        <span className="text-xs text-slate-400">goal: {goal} cups</span>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" onClick={handleRemove} disabled={cups === 0}>
          <Minus size={14} />
        </Button>
        <div className="flex-1 text-center">
          <span className="text-2xl font-bold text-cyan-600">{cups}</span>
          <span className="text-sm text-slate-400"> / {goal} cups</span>
        </div>
        <Button variant="outline" size="icon" className="h-8 w-8 rounded-full" onClick={handleAdd}>
          <Plus size={14} />
        </Button>
      </div>

      <div className="w-full bg-slate-100 rounded-full h-2">
        <div
          className="bg-cyan-400 h-2 rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
      {cups >= goal && (
        <p className="text-xs text-cyan-600 font-medium mt-1 text-center">Goal reached!</p>
      )}
    </div>
  )
}
