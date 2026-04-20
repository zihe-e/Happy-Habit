import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useBudgetStore } from '@/store/budgetStore'
import { useAppSettingsStore } from '@/store/appSettingsStore'
import { CURRENCY_MAP } from '@/lib/currencies'
import type { BudgetTransaction } from '@/lib/database.types'
import EditTransactionDialog from './EditTransactionDialog'

interface Props {
  transaction: BudgetTransaction
}

const TYPE_DOT: Record<string, string> = {
  income:  'bg-green-500',
  expense: 'bg-red-500',
  deposit: 'bg-blue-500',
  debt:    'bg-orange-500',
  stock:   'bg-purple-500',
}

const TYPE_AMOUNT: Record<string, string> = {
  income:  'text-green-600',
  expense: 'text-red-500',
  deposit: 'text-blue-600',
  debt:    'text-orange-500',
  stock:   'text-purple-600',
}

const TYPE_SIGN: Record<string, string> = {
  income:  '+',
  expense: '-',
  deposit: '+',
  debt:    '-',
  stock:   '+',
}

export default function TransactionItem({ transaction: tx }: Props) {
  const deleteTransaction = useBudgetStore((s) => s.deleteTransaction)
  const { formatAmount: formatMoney, settings: appSettings } = useAppSettingsStore()
  const { locale } = CURRENCY_MAP[appSettings.currency]

  const formatDate = (date: string) =>
    new Date(date + 'T00:00:00').toLocaleDateString(locale, {
      month: 'short',
      day: 'numeric',
    })

  const formatAmount = (amount: number) => formatMoney(amount)

  return (
    <div className="flex items-center gap-3 bg-white rounded-xl border border-slate-200 px-4 py-3 shadow-sm">
      <div className={`h-2 w-2 rounded-full flex-shrink-0 ${TYPE_DOT[tx.type] ?? 'bg-slate-400'}`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 truncate">
          {tx.description || tx.category}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <Badge variant="secondary" className="text-xs py-0">{tx.category}</Badge>
          <span className="text-xs text-slate-400">{formatDate(tx.date)}</span>
          <span className="text-xs text-slate-300 capitalize">{tx.type}</span>
        </div>
      </div>
      <span className={`text-sm font-semibold flex-shrink-0 ${TYPE_AMOUNT[tx.type] ?? 'text-slate-600'}`}>
        {TYPE_SIGN[tx.type] ?? ''}{formatAmount(tx.amount)}
      </span>
      <div className="flex items-center gap-0.5 flex-shrink-0">
        <EditTransactionDialog transaction={tx} />
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-slate-400 hover:text-red-500"
          onClick={() => deleteTransaction(tx.id)}
        >
          <Trash2 size={14} />
        </Button>
      </div>
    </div>
  )
}
