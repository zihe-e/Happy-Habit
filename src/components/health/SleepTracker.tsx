import { useState } from 'react'
import { Moon, Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { SleepLog } from '@/lib/database.types'

interface SleepTrackerProps {
  sleepLog: SleepLog | null
  onAdd: (data: { hours: number; quality?: number }) => void
}

export default function SleepTracker({ sleepLog, onAdd }: SleepTrackerProps) {
  const [hours, setHours] = useState('')
  const [quality, setQuality] = useState(0)
  const [saving, setSaving] = useState(false)

  const handleSave = async () => {
    if (!hours) return
    setSaving(true)
    await onAdd({ hours: Number(hours), quality: quality || undefined })
    setSaving(false)
    setHours('')
    setQuality(0)
  }

  if (sleepLog) {
    return (
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 mb-2">
          <Moon size={16} className="text-violet-500" />
          <p className="text-sm font-semibold text-slate-700">Sleep</p>
        </div>
        <p className="text-2xl font-bold text-violet-600">{sleepLog.hours}h</p>
        {sleepLog.quality && (
          <div className="flex gap-0.5 mt-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                size={14}
                className={s <= sleepLog.quality! ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200'}
              />
            ))}
          </div>
        )}
        <p className="text-xs text-slate-400 mt-1">Logged for today</p>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
      <div className="flex items-center gap-2 mb-3">
        <Moon size={16} className="text-violet-500" />
        <p className="text-sm font-semibold text-slate-700">Log Sleep</p>
      </div>
      <div className="space-y-3">
        <div>
          <label className="text-xs text-slate-500">Hours slept</label>
          <Input
            type="number"
            step="0.5"
            min="0"
            max="24"
            placeholder="7.5"
            value={hours}
            onChange={(e) => setHours(e.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <label className="text-xs text-slate-500">Quality</label>
          <div className="flex gap-1 mt-1">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} type="button" onClick={() => setQuality(s)}>
                <Star
                  size={22}
                  className={s <= quality ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200'}
                />
              </button>
            ))}
          </div>
        </div>
        <Button className="w-full" onClick={handleSave} disabled={!hours || saving}>
          {saving ? 'Saving…' : 'Log Sleep'}
        </Button>
      </div>
    </div>
  )
}
