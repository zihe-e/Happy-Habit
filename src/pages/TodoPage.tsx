import { useEffect, useState } from 'react'
import { useTodoStore } from '@/store/todoStore'
import { useAuthStore } from '@/store/authStore'
import AddTodoForm from '@/components/todo/AddTodoForm'
import TodoItem from '@/components/todo/TodoItem'
import { Badge } from '@/components/ui/badge'

type Filter = 'all' | 'active' | 'completed'

export default function TodoPage() {
  const [filter, setFilter] = useState<Filter>('all')
  const user = useAuthStore((s) => s.user)
  const { todos, loading, fetchTodos, subscribeRealtime } = useTodoStore()

  useEffect(() => {
    if (!user) return
    fetchTodos(user.id)
    const unsub = subscribeRealtime(user.id)
    return unsub
  }, [user, fetchTodos, subscribeRealtime])

  const filtered = todos.filter((t) => {
    if (filter === 'active') return !t.completed
    if (filter === 'completed') return t.completed
    return true
  })

  const activeCount = todos.filter((t) => !t.completed).length

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">To-Do</h1>
          <p className="text-sm text-slate-500">{activeCount} task{activeCount !== 1 ? 's' : ''} remaining</p>
        </div>
      </div>

      <AddTodoForm />

      <div className="flex gap-2">
        {(['all', 'active', 'completed'] as Filter[]).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors capitalize ${
              filter === f
                ? 'bg-blue-600 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-400 text-sm">
            {filter === 'completed' ? 'No completed tasks yet' : 'No tasks yet — add one above!'}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((todo) => (
            <TodoItem key={todo.id} todo={todo} />
          ))}
        </div>
      )}

      {todos.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <Badge variant="secondary">{todos.length} total</Badge>
          <Badge variant="secondary">{todos.filter((t) => t.completed).length} done</Badge>
        </div>
      )}
    </div>
  )
}
