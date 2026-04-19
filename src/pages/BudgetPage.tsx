import { useEffect } from 'react'
import { useBudgetStore } from '@/store/budgetStore'
import { useAuthStore } from '@/store/authStore'
import AddTransactionDialog from '@/components/budget/AddTransactionDialog'
import TransactionItem from '@/components/budget/TransactionItem'

export default function BudgetPage() {
  const user = useAuthStore((s) => s.user)
  const { transactions, loading, fetchTransactions, subscribeRealtime } = useBudgetStore()

  useEffect(() => {
    if (!user) return
    fetchTransactions(user.id)
    const unsub = subscribeRealtime(user.id)
    return unsub
  }, [user, fetchTransactions, subscribeRealtime])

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

  const formatCurrency = (n: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n)

  const monthLabel = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Budget</h1>
          <p className="text-sm text-slate-500">{monthLabel}</p>
        </div>
        <AddTransactionDialog />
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
