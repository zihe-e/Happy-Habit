import { useEffect, useMemo, useState } from 'react'
import { useBudgetStore } from '@/store/budgetStore'
import { useBudgetSettingsStore } from '@/store/budgetSettingsStore'
import { useAuthStore } from '@/store/authStore'
import { useAppSettingsStore } from '@/store/appSettingsStore'
import { useT } from '@/lib/translations/index'
import { CURRENCY_MAP } from '@/lib/currencies'
import AddTransactionDialog from '@/components/budget/AddTransactionDialog'
import BudgetSettingsDialog from '@/components/budget/BudgetSettingsDialog'
import TransactionItem from '@/components/budget/TransactionItem'
import ExpenseDonutChart from '@/components/budget/ExpenseDonutChart'

type TxType = 'expense' | 'income' | 'deposit' | 'debt' | 'stock'

export default function BudgetPage() {
  const user = useAuthStore((s) => s.user)
  const { transactions, loading, fetchTransactions, subscribeRealtime } = useBudgetStore()
  const { settings, fetchSettings } = useBudgetSettingsStore()
  const { formatAmount, convertAmount, settings: appSettings } = useAppSettingsStore()
  const t = useT()
  const [activeTypes, setActiveTypes] = useState<Set<TxType>>(new Set(['expense']))

  useEffect(() => {
    if (!user) return
    fetchTransactions(user.id)
    fetchSettings(user.id)
    const unsub = subscribeRealtime(user.id)
    return unsub
  }, [user, fetchTransactions, fetchSettings, subscribeRealtime])

  const TYPE_CONFIG: { type: TxType; label: string; textColor: string; activeClass: string }[] = [
    { type: 'income',  label: t('type_income'),  textColor: 'text-green-600',  activeClass: 'bg-green-500 text-white border-green-500' },
    { type: 'expense', label: t('type_expense'), textColor: 'text-red-500',    activeClass: 'bg-red-500 text-white border-red-500' },
    { type: 'deposit', label: t('type_deposit'), textColor: 'text-blue-600',   activeClass: 'bg-blue-500 text-white border-blue-500' },
    { type: 'debt',    label: t('type_debt'),    textColor: 'text-orange-500', activeClass: 'bg-orange-500 text-white border-orange-500' },
    { type: 'stock',   label: t('type_stock'),   textColor: 'text-purple-600', activeClass: 'bg-purple-500 text-white border-purple-500' },
  ]

  const now = new Date()
  const currentMonth = now.getMonth()
  const currentYear = now.getFullYear()

  const monthlyTxs = useMemo(() => transactions.filter((tx) => {
    const d = new Date(tx.date + 'T00:00:00')
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear
  }), [transactions, currentMonth, currentYear])

  const totals = useMemo(() => {
    const map: Record<TxType, number> = { income: 0, expense: 0, deposit: 0, debt: 0, stock: 0 }
    for (const tx of monthlyTxs) {
      if (tx.type in map) map[tx.type as TxType] += tx.amount
    }
    return map
  }, [monthlyTxs])

  const balance = totals.income - totals.expense

  const { locale, symbol } = CURRENCY_MAP[appSettings.currency]
  const monthLabel = now.toLocaleDateString(locale, { month: 'long', year: 'numeric' })

  const categorySettingsMap: Record<TxType, { name: string; color: string }[]> = {
    expense: settings.expenseCategories,
    income:  settings.incomeCategories,
    deposit: settings.depositCategories,
    debt:    settings.debtCategories,
    stock:   settings.stockCategories,
  }

  const chartData = useMemo(() => {
    const grouped: Record<string, { value: number; color: string }> = {}
    for (const tx of monthlyTxs) {
      if (!activeTypes.has(tx.type as TxType)) continue
      const cats = categorySettingsMap[tx.type as TxType]
      const color = cats.find((c) => c.name === tx.category)?.color ?? '#94a3b8'
      if (grouped[tx.category]) {
        grouped[tx.category].value += tx.amount
      } else {
        grouped[tx.category] = { value: tx.amount, color }
      }
    }
    return Object.entries(grouped).map(([name, { value, color }]) => ({
      name,
      value: convertAmount(value),
      color,
    }))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthlyTxs, activeTypes, settings, appSettings])

  const toggleType = (type: TxType) => {
    setActiveTypes((prev) => {
      const next = new Set(prev)
      if (next.has(type)) { next.delete(type) } else { next.add(type) }
      return next
    })
  }

  const limitPct =
    settings.monthlyLimit && settings.monthlyLimit > 0
      ? Math.min((totals.expense / settings.monthlyLimit) * 100, 100)
      : null

  const activeLabels = TYPE_CONFIG.filter((c) => activeTypes.has(c.type)).map((c) => c.label)
  const chartTitle = activeLabels.length === 0
    ? t('no_type_selected')
    : activeLabels.length === 1
    ? `${activeLabels[0]} by Category`
    : 'By Category'

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{t('budget_title')}</h1>
          <p className="text-sm text-slate-500">{monthLabel}</p>
        </div>
        <div className="flex gap-2">
          <BudgetSettingsDialog />
          <AddTransactionDialog />
        </div>
      </div>

      {/* Summary Cards — row 1: Income / Expense / Balance */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <p className="text-xs text-slate-500 mb-1">{t('income')}</p>
          <p className="text-lg font-bold text-green-600">{formatAmount(totals.income)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <p className="text-xs text-slate-500 mb-1">{t('expenses')}</p>
          <p className="text-lg font-bold text-red-500">{formatAmount(totals.expense)}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <p className="text-xs text-slate-500 mb-1">{t('balance')}</p>
          <p className={`text-lg font-bold ${balance >= 0 ? 'text-accent-600' : 'text-red-500'}`}>
            {formatAmount(balance)}
          </p>
        </div>
      </div>

      {/* Summary Cards — row 2: Deposit / Debt / Stock */}
      <div className="grid grid-cols-3 gap-3">
        {(['deposit', 'debt', 'stock'] as TxType[]).map((type) => {
          const cfg = TYPE_CONFIG.find((c) => c.type === type)!
          return (
            <div key={type} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <p className="text-xs text-slate-500 mb-1">{cfg.label}</p>
              <p className={`text-lg font-bold ${cfg.textColor}`}>{formatAmount(totals[type])}</p>
            </div>
          )
        })}
      </div>

      {/* Monthly Budget Progress */}
      {limitPct !== null && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-2">
          <div className="flex justify-between text-xs text-slate-500">
            <span>{t('monthly_limit')}</span>
            <span>
              {formatAmount(totals.expense)} / {formatAmount(settings.monthlyLimit!)}
            </span>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all ${
                limitPct >= 90 ? 'bg-red-500' : limitPct >= 70 ? 'bg-yellow-400' : 'bg-accent-500'
              }`}
              style={{ width: `${limitPct}%` }}
            />
          </div>
        </div>
      )}

      {/* Chart toggles — multi-select pills */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {TYPE_CONFIG.map(({ type, label, activeClass }) => (
          <button
            key={type}
            onClick={() => toggleType(type)}
            className={`shrink-0 px-3 py-1.5 text-xs font-medium rounded-full border transition-colors ${
              activeTypes.has(type)
                ? activeClass
                : 'border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Donut Chart */}
      {chartData.length > 0 ? (
        <ExpenseDonutChart data={chartData} currencySymbol={symbol} title={chartTitle} />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-8 text-center">
          <p className="text-slate-400 text-sm">
            {activeTypes.size === 0 ? t('no_type_selected') : t('no_data_this_month')}
          </p>
        </div>
      )}

      <h2 className="text-sm font-semibold text-slate-700">{t('all_transactions')}</h2>

      {loading ? (
        <div className="text-center py-12 text-slate-400">{t('loading')}</div>
      ) : transactions.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-slate-400 text-sm">{t('no_transactions')}</p>
          <p className="text-slate-300 text-xs mt-1">{t('no_transactions_hint')}</p>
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
