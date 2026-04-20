import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useTodoStore } from '@/store/todoStore'
import type { Todo } from '@/lib/database.types'

interface Props {
  todo: Todo
}

const PRIORITY_COLORS: Record<string, string> = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-yellow-100 text-yellow-700',
  low: 'bg-slate-100 text-slate-600',
}

export default function TodoItem({ todo }: Props) {
  const toggleTodo = useTodoStore((s) => s.toggleTodo)
  const deleteTodo = useTodoStore((s) => s.deleteTodo)

  const formatDate = (date: string) =>
    new Date(date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

  const isOverdue =
    todo.due_date && !todo.completed && new Date(todo.due_date) < new Date(new Date().toDateString())

  return (
    <div className="flex items-center gap-3 bg-white rounded-xl border border-slate-200 px-4 py-3 shadow-sm group">
      <input
        type="checkbox"
        checked={todo.completed}
        onChange={() => toggleTodo(todo.id, !todo.completed)}
        className="h-4 w-4 rounded border-slate-300 cursor-pointer flex-shrink-0"
        style={{ accentColor: 'var(--accent-600)' }}
      />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <p
            className={`text-sm font-medium truncate ${
              todo.completed ? 'line-through text-slate-400' : 'text-slate-800'
            }`}
          >
            {todo.title}
          </p>
          {todo.priority && (
            <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium flex-shrink-0 ${PRIORITY_COLORS[todo.priority]}`}>
              {todo.priority}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 flex-wrap mt-0.5">
          {todo.due_date && (
            <p className={`text-xs ${isOverdue ? 'text-red-500' : 'text-slate-400'}`}>
              Due {formatDate(todo.due_date)}
            </p>
          )}
          {todo.category && (
            <p className="text-xs text-slate-400">{todo.category}</p>
          )}
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500"
        onClick={() => deleteTodo(todo.id)}
      >
        <Trash2 size={14} />
      </Button>
    </div>
  )
}
