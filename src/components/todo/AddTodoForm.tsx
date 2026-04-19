import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useTodoStore } from '@/store/todoStore'
import { useAuthStore } from '@/store/authStore'

export default function AddTodoForm() {
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState<'high' | 'medium' | 'low' | ''>('')
  const [repeat, setRepeat] = useState<'daily' | 'weekly' | 'monthly' | 'none' | ''>('')
  const [category, setCategory] = useState('')
  const [cost, setCost] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [loading, setLoading] = useState(false)
  const addTodo = useTodoStore((s) => s.addTodo)
  const user = useAuthStore((s) => s.user)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !user) return
    setLoading(true)
    await addTodo(user.id, title.trim(), dueDate || undefined, {
      priority: priority || undefined,
      repeat: repeat || undefined,
      category: category.trim() || undefined,
      cost: cost ? parseFloat(cost) : undefined,
    })
    setTitle('')
    setDueDate('')
    setPriority('')
    setRepeat('')
    setCategory('')
    setCost('')
    setLoading(false)
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 space-y-3">
      <h2 className="text-sm font-semibold text-slate-700">Add Task</h2>
      <div className="flex gap-2">
        <Input
          placeholder="What do you need to do?"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="flex-1"
        />
        <div className="space-y-1 hidden sm:block">
          <Label htmlFor="due-date" className="sr-only">Due date</Label>
          <Input
            id="due-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>
        <Button type="submit" disabled={loading || !title.trim()}>
          Add
        </Button>
      </div>
      <div className="sm:hidden">
        <Input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          placeholder="Due date (optional)"
        />
      </div>

      {/* More options toggle */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 transition-colors"
      >
        {expanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
        {expanded ? 'Fewer options' : 'More options'}
      </button>

      {expanded && (
        <div className="space-y-3 pt-1">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as typeof priority)}>
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Repeat</Label>
              <Select value={repeat} onValueChange={(v) => setRepeat(v as typeof repeat)}>
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="form-category" className="text-xs">Category</Label>
              <Input
                id="form-category"
                placeholder="e.g. Work, Health"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-8 text-sm"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="form-cost" className="text-xs">Planned Cost ($)</Label>
              <Input
                id="form-cost"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
                className="h-8 text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  )
}
