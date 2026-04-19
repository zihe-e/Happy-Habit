import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import type { WeightLog } from '@/lib/database.types'

interface WeightTrendChartProps {
  weightHistory: WeightLog[]
}

export default function WeightTrendChart({ weightHistory }: WeightTrendChartProps) {
  if (weightHistory.length < 2) {
    return (
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
        <p className="text-sm font-semibold text-slate-700 mb-1">Weight Trend</p>
        <p className="text-xs text-slate-400">Log at least 2 weigh-ins to see your trend.</p>
      </div>
    )
  }

  const data = weightHistory.map((w) => ({
    date: w.date.slice(5),
    kg: Number(w.weight_kg),
  }))

  const weights = data.map((d) => d.kg)
  const minKg = Math.floor(Math.min(...weights) - 1)
  const maxKg = Math.ceil(Math.max(...weights) + 1)

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
      <p className="text-sm font-semibold text-slate-700 mb-3">Weight Trend (30 days)</p>
      <ResponsiveContainer width="100%" height={160}>
        <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
          <YAxis domain={[minKg, maxKg]} tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
            formatter={(v) => [`${v} kg`, 'Weight']}
          />
          <Line
            type="monotone"
            dataKey="kg"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ r: 3, fill: '#3b82f6' }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
