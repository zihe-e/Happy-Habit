import { useEffect, useMemo } from 'react'
import { useBudgetStore } from '@/store/budgetStore'
import { useBudgetSettingsStore } from '@/store/budgetSettingsStore'
import { useAuthStore } from '@/store/authStore'
import AddTransactionDialog from '@/components/budget/AddTransactionDialog'
import BudgetSettingsDialog from '@/components/budget/BudgetSettingsDialog'
import TransactionItem from '@/components/budget/TransactionItem'
import ExpenseDonutChart from '@/components/budget/ExpenseDonutChart'

export default function BudgetPage() {
  const user = useAuthStore((s) => s.user)
  const { transactions, loading, fetchTransactions, subscribeRealtime } = useBudgetStore()
  const { settings, fetchSettings } = useBudgetSettingsStore()

  useEffect(() => {
    if (!user) return
    fetchTransactions(user.id)
    fetchSettings(user.id)
    const unsub = subscribeRealtime(user.id)
    return unsub
  }, [user, fetchTransactions, fetchSettings, subscribeRealtime])

  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  const monthlyTxs = transactions.filter((tx) => {
    const d = new Date(tx.date + 'T00:00:00')
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear
  })

  const totalIncome = monthlyTxs
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0)

  const totalExpenses = monthlyTxs
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0)

  const balance = totalIncome - totalExpenses

  const sym = settings.currencySymbol
  const formatCurrency = (n: number) =>
    `${n < 0 ? '-' : ''}${sym}${Math.abs(n).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`

  const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const chartData = useMemo(() => {
    const grouped = monthlyTxs
      .filter((t) => t.type === 'expense')
      .reduce<Record<string, number>>((acc, t) => {
        acc[t.category] = (acc[t.category] ?? 0) + t.amount
        return acc
      }, {})

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value,
      color: settings.expenseCategories.find((c) => c.name === name)?.color ?? '#94a3b8',
    }))
  }, [monthlyTxs, settings.expenseCategories])

  const limitPct =
    settings.monthlyLimit && settings.monthlyLimit > 0
      ? Math.min((totalExpenses / settings.monthlyLimit) * 100, 100)
      : null

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Budget</h1>
          <p className="text-sm text-slate-500">{monthLabel}</p>
        </div>
        <div className="flex gap-2">
          <BudgetSettingsDialog />
          <AddTransactionDialog />
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <p className="text-xs text-slate-500 mb-1">Income</p>
          <p className="text-lg font-bold text-green-600">{formatCurrency(totalIncome)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <p className="text-xs text-slate-500 mb-1">Expenses</p>
          <p className="text-lg font-bold text-red-500">{formatCurrency(totalExpenses)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <p className="text-xs text-slate-500 mb-1">Balance</p>
          <p className={`text-lg font-bold ${balance >= 0 ? 'text-blue-600' : 'text-red-500'}`}>
            {formatCurrency(balance)}
          </p>
        </div>
      </div>

      {/* Monthly Budget Progress */}
      {limitPct !== null && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-2">
          <div className="flex justify-between text-xs text-slate-500">
            <span>Monthly limit</span>
            <span>
              {formatCurrency(totalExpenses)} / {formatCurrency(settings.monthlyLimit!)}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                limitPct >= 90 ? 'bg-red-500' : limitPct >= 70 ? 'bg-yellow-400' : 'bg-blue-500'
              }`}
              style={{ width: `${limitPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Donut Chart */}
      {chartData.length > 0 && (
        <ExpenseDonutChart data={chartData} currencySymbol={sym} />
      )}

      <h2 className="text-sm font-semibold text-slate-700">All Transactions</h2>

      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading...</div>
      ) : transactions.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-slate-400 text-sm">No transactions yet</p>
          <p className="text-slate-300 text-xs mt-1">Add your first transaction above!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {transactions.map((tx) => (
            <TransactionItem key={tx.id} transaction={tx} />
          ))}
        </div>
      )}
    </div>
  )
}
