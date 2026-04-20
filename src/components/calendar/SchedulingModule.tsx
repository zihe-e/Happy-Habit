import { useState } from 'react'
import { Search, RefreshCw, Plus, Pencil, Trash2, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Todo, BudgetTransaction } from '@/lib/database.types'

interface Props {
  todos: Todo[]
  selectedDate: string | null
  transactions: BudgetTransaction[]
  onAdd: () => void
  onEdit: (todo: Todo) => void
  onDelete: (id: string) => void
  onToggleComplete: (id: string, completed: boolean) => void
  onRefresh: () => void
  onShowTodo: () => void
}

const PRIORITY_BADGE: Record<string, string> = {
  high: 'bg-red-100 text-red-700 border-red-200',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  low: 'bg-slate-100 text-slate-600 border-slate-200',
}

export default function SchedulingModule({
  todos,
  selectedDate,
  transactions,
  onAdd,
  onEdit,
  onDelete,
  onToggleComplete,
  onRefresh,
  onShowTodo,
}: Props) {
  const [searchQuery, setSearchQuery] = useState('')
  const [showSelectedDate, setShowSelectedDate] = useState(false)
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'high' | 'medium' | 'low'>('all')
  const [selectedTodoId, setSelectedTodoId] = useState<string | null>(null)

  const scope = showSelectedDate && selectedDate
    ? todos.filter((t) => t.due_date === selectedDate)
    : todos

  const filtered = scope
    .filter((t) => priorityFilter === 'all' || t.priority === priorityFilter)
    .filter((t) =>
      !searchQuery.trim() || t.title.toLowerCase().includes(searchQuery.toLowerCase())
    )

  const selectedTodo = filtered.find((t) => t.id === selectedTodoId) ?? null

  const total = scope.length
  const completedCount = scope.filter((t) => t.completed).length
  const completionRate = total > 0 ? Math.round((completedCount / total) * 100) : 0
  const plannedCost = scope.reduce((s, t) => s + (t.cost ?? 0), 0)
  const actualSpending = transactions
    .filter(
      (tx) =>
        tx.type === 'expense' &&
        (!showSelectedDate || !selectedDate || tx.date === selectedDate)
    )
    .reduce((s, tx) => s + tx.amount, 0)

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-slate-800">Scheduling Module</h2>
          <Button variant="ghost" size="sm" onClick={onShowTodo} className="h-7 w-7 p-0 rounded-full">
            <Plus size={16} />
          </Button>
        </div>

        {/* Search + toggle */}
        <div className="flex gap-2 mb-3">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input
              placeholder="Search tasks…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 h-8 text-sm"
            />
          </div>
          <Button
            variant={showSelectedDate ? 'default' : 'outline'}
            size="sm"
            className="text-xs whitespace-nowrap h-8"
            onClick={() => setShowSelectedDate((v) => !v)}
            disabled={!selectedDate}
          >
            {selectedDate ? 'Selected Date' : 'No Date'}
          </Button>
        </div>

        {/* Priority filter */}
        <Select
          value={priorityFilter}
          onValueChange={(v) => setPriorityFilter(v as typeof priorityFilter)}
        >
          <SelectTrigger className="h-8 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Task table */}
      <div className="flex-1 overflow-y-auto">
        {/* Column headers */}
        <div className="grid grid-cols-[16px_1fr_64px_60px_72px] gap-2 px-4 py-2 text-[11px] font-semibold text-slate-400 uppercase tracking-wide border-b border-slate-100">
          <span />
          <span>Title</span>
          <span>Priority</span>
          <span>Repeat</span>
          <span>Category</span>
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-slate-400 text-center py-8">No tasks found</p>
        ) : (
          filtered.map((todo) => (
            <button
              key={todo.id}
              onClick={() => setSelectedTodoId(todo.id === selectedTodoId ? null : todo.id)}
              className={`w-full grid grid-cols-[16px_1fr_64px_60px_72px] gap-2 px-4 py-2.5 text-left text-sm transition-colors border-b border-slate-50 hover:bg-slate-50 ${
                todo.id === selectedTodoId ? 'bg-accent-50 border-accent-100' : ''
              }`}
            >
              <span
                className={`mt-0.5 h-3 w-3 rounded-full flex-shrink-0 ${
                  todo.completed ? 'bg-green-500' : 'bg-accent-400'
                }`}
              />
              <span
                className={`truncate font-medium ${
                  todo.completed ? 'line-through text-slate-400' : 'text-slate-800'
                }`}
              >
                {todo.title}
              </span>
              <span>
                {todo.priority ? (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${PRIORITY_BADGE[todo.priority]}`}
                  >
                    {todo.priority.charAt(0).toUpperCase() + todo.priority.slice(1)}
                  </span>
                ) : (
                  <span className="text-slate-300">—</span>
                )}
              </span>
              <span className="text-xs text-slate-500 capitalize truncate">
                {todo.repeat && todo.repeat !== 'none' ? todo.repeat : <span className="text-slate-300">—</span>}
              </span>
              <span className="text-xs text-slate-500 truncate">
                {todo.category || <span className="text-slate-300">—</span>}
              </span>
            </button>
          ))
        )}
      </div>

      {/* Task details */}
      {selectedTodo && (
        <div className="border-t border-slate-100 p-4 bg-slate-50">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Task Details</p>
          <div className="space-y-1 text-sm">
            <p className="font-medium text-slate-800">{selectedTodo.title}</p>
            <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-slate-500">
              <span>Status: {selectedTodo.completed ? 'Completed' : 'Pending'}</span>
              {selectedTodo.due_date && <span>Due: {selectedTodo.due_date}</span>}
              {selectedTodo.priority && <span>Priority: {selectedTodo.priority}</span>}
              {selectedTodo.repeat && selectedTodo.repeat !== 'none' && (
                <span>Repeat: {selectedTodo.repeat}</span>
              )}
              {selectedTodo.category && <span>Category: {selectedTodo.category}</span>}
              {selectedTodo.cost != null && (
                <span>Planned Cost: ${selectedTodo.cost.toFixed(2)}</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="border-t border-slate-100 p-4 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <Button size="sm" onClick={onAdd} className="gap-1.5">
            <Plus size={13} /> Add Task
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={!selectedTodo}
            onClick={() => selectedTodo && onEdit(selectedTodo)}
            className="gap-1.5"
          >
            <Pencil size={13} /> Edit Task
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={!selectedTodo}
            onClick={() => selectedTodo && onDelete(selectedTodo.id)}
            className="gap-1.5 text-red-600 hover:text-red-700 border-red-200 hover:bg-red-50"
          >
            <Trash2 size={13} /> Delete
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={!selectedTodo}
            onClick={() =>
              selectedTodo && onToggleComplete(selectedTodo.id, !selectedTodo.completed)
            }
            className="gap-1.5"
          >
            <CheckCircle size={13} /> Toggle
          </Button>
        </div>
        <Button size="sm" variant="ghost" onClick={onRefresh} className="w-full gap-1.5 text-slate-500">
          <RefreshCw size={13} /> Refresh
        </Button>
      </div>

      {/* Scheduling Insights */}
      <div className="border-t border-slate-100 p-4 bg-slate-50 rounded-b-xl">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">
          Scheduling Insights
        </p>
        <div className="space-y-1 text-xs text-slate-600">
          <div className="flex justify-between">
            <span>Completion rate{showSelectedDate && selectedDate ? ' (selected day)' : ''}:</span>
            <span className="font-semibold">{completionRate}%</span>
          </div>
          <div className="flex justify-between">
            <span>Planned task cost:</span>
            <span className="font-semibold">${plannedCost.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span>Actual spending:</span>
            <span className="font-semibold text-emerald-700">${actualSpending.toFixed(2)}</span>
          </div>
          <p className="text-[10px] text-slate-400 pt-1 leading-snug">
            Every planned task cost can be compared with actual budget expenses.
          </p>
        </div>
      </div>
    </div>
  )
}
