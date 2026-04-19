import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'

interface ChartEntry {
  name: string
  value: number
  color: string
}

interface Props {
  data: ChartEntry[]
  currencySymbol: string
  title?: string
}

const formatAmount = (symbol: string, n: number) =>
  `${symbol}${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export default function ExpenseDonutChart({ data, currencySymbol, title = 'Spending by Category' }: Props) {
  const total = data.reduce((sum, d) => sum + d.value, 0)

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-4">
      <h2 className="text-sm font-semibold text-slate-700">{title}</h2>

      <div className="relative w-full" style={{ height: 220 }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={95}
              paddingAngle={2}
              dataKey="value"
              strokeWidth={0}
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => [formatAmount(currencySymbol, Number(value)), '']}
              contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xs text-slate-400">Total</span>
          <span className="text-lg font-bold text-slate-800">
            {formatAmount(currencySymbol, total)}
          </span>
        </div>
      </div>

      {/* Legend */}
      <div className="grid grid-cols-2 gap-x-4 gap-y-2">
        {data.map((entry) => {
          const pct = total > 0 ? ((entry.value / total) * 100).toFixed(0) : '0'
          return (
            <div key={entry.name} className="flex items-center gap-2 min-w-0">
              <span
                className="h-3 w-3 rounded-full shrink-0"
                style={{ backgroundColor: entry.color }}
              />
              <span className="text-xs text-slate-600 truncate flex-1">{entry.name}</span>
              <span className="text-xs text-slate-400 shrink-0">{pct}%</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
