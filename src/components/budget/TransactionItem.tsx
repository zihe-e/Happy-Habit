import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useBudgetStore } from '@/store/budgetStore'
import type { BudgetTransaction } from '@/lib/database.types'

interface Props {
  transaction: BudgetTransaction
}

export default function TransactionItem({ transaction: tx }: Props) {
  const deleteTransaction = useBudgetStore((s) => s.deleteTransaction)

  const formatDate = (date: string) =>
    new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })

  const formatAmount = (amount: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount)

  return (
    <div className="flex items-center gap-3 bg-white rounded-xl border border-slate-200 px-4 py-3 shadow-sm group">
      <div
        className={`h-2 w-2 rounded-full flex-shrink-0 ${
          tx.type === 'income' ? 'bg-green-500' : 'bg-red-500'
        }`}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 truncate">
          {tx.description || tx.category}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <Badge variant="secondary" className="text-xs py-0">{tx.category}</Badge>
          <span className="text-xs text-slate-400">{formatDate(tx.date)}</span>
        </div>
      </div>
      <span
        className={`text-sm font-semibold flex-shrink-0 ${
          tx.type === 'income' ? 'text-green-600' : 'text-red-500'
        }`}
      >
        {tx.type === 'income' ? '+' : '-'}{formatAmount(tx.amount)}
      </span>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500"
        onClick={() => deleteTransaction(tx.id)}
      >
        <Trash2 size={14} />
      </Button>
    </div>
  )
}
