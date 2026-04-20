import { useState } from 'react'
import { Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useBudgetStore } from '@/store/budgetStore'
import { useBudgetSettingsStore } from '@/store/budgetSettingsStore'
import type { BudgetTransaction } from '@/lib/database.types'

type TxType = 'expense' | 'income' | 'deposit' | 'debt' | 'stock'

const TYPE_CONFIG: Record<TxType, { label: string; activeClass: string }> = {
  expense:  { label: 'Expense',  activeClass: 'bg-red-500 text-white' },
  income:   { label: 'Income',   activeClass: 'bg-green-500 text-white' },
  deposit:  { label: 'Deposit',  activeClass: 'bg-blue-500 text-white' },
  debt:     { label: 'Debt',     activeClass: 'bg-orange-500 text-white' },
  stock:    { label: 'Stock',    activeClass: 'bg-purple-500 text-white' },
}

interface Props {
  transaction: BudgetTransaction
}

export default function EditTransactionDialog({ transaction: tx }: Props) {
  const { settings } = useBudgetSettingsStore()
  const [open, setOpen] = useState(false)
  const [type, setType] = useState<TxType>(tx.type as TxType)
  const [amount, setAmount] = useState(String(tx.amount))
  const [category, setCategory] = useState(tx.category)
  const [description, setDescription] = useState(tx.description ?? '')
  const [date, setDate] = useState(tx.date)
  const [loading, setLoading] = useState(false)
  const updateTransaction = useBudgetStore((s) => s.updateTransaction)

  const categoryMap: Record<TxType, string[]> = {
    expense: settings.expenseCategories.map((c) => c.name),
    income:  settings.incomeCategories.map((c) => c.name),
    deposit: settings.depositCategories.map((c) => c.name),
    debt:    settings.debtCategories.map((c) => c.name),
    stock:   settings.stockCategories.map((c) => c.name),
  }

  const handleOpen = (isOpen: boolean) => {
    if (isOpen) {
      setType(tx.type as TxType)
      setAmount(String(tx.amount))
      setCategory(tx.category)
      setDescription(tx.description ?? '')
      setDate(tx.date)
    }
    setOpen(isOpen)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!category) return
    setLoading(true)
    await updateTransaction(tx.id, {
      amount: parseFloat(amount),
      category,
      description,
      type,
      date,
    })
    setLoading(false)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-slate-400 hover:text-accent-500"
        >
          <Pencil size={14} />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Transaction</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1">
            <div className="flex rounded-lg overflow-hidden border border-slate-200">
              {(['expense', 'income', 'deposit'] as TxType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setType(t); setCategory('') }}
                  className={`flex-1 py-2 text-sm font-medium transition-colors ${
                    type === t ? TYPE_CONFIG[t].activeClass : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {TYPE_CONFIG[t].label}
                </button>
              ))}
            </div>
            <div className="flex rounded-lg overflow-hidden border border-slate-200">
              {(['debt', 'stock'] as TxType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => { setType(t); setCategory('') }}
                  className={`flex-1 py-2 text-sm font-medium transition-colors ${
                    type === t ? TYPE_CONFIG[t].activeClass : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {TYPE_CONFIG[t].label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="edit-amount">Amount</Label>
            <Input
              id="edit-amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="space-y-1">
            <Label>Category</Label>
            <Select value={category} onValueChange={setCategory} required>
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                {categoryMap[type].map((c: string) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1">
            <Label htmlFor="edit-description">Description (optional)</Label>
            <Input
              id="edit-description"
              placeholder="What was this for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="edit-tx-date">Date</Label>
            <Input
              id="edit-tx-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !amount || !category}>
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
