import { useState, useEffect } from 'react'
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useTodoStore } from '@/store/todoStore'
import type { Todo } from '@/lib/database.types'

interface Props {
  todo: Todo
  open: boolean
  onOpenChange: (v: boolean) => void
}

export default function EditTodoDialog({ todo, open, onOpenChange }: Props) {
  const updateTodo = useTodoStore((s) => s.updateTodo)

  const [title, setTitle] = useState(todo.title)
  const [dueDate, setDueDate] = useState(todo.due_date ?? '')
  const [priority, setPriority] = useState<'high' | 'medium' | 'low' | ''>(todo.priority ?? '')
  const [repeat, setRepeat] = useState<'daily' | 'weekly' | 'monthly' | 'none' | ''>(todo.repeat ?? '')
  const [category, setCategory] = useState(todo.category ?? '')
  const [cost, setCost] = useState(todo.cost != null ? String(todo.cost) : '')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    setTitle(todo.title)
    setDueDate(todo.due_date ?? '')
    setPriority(todo.priority ?? '')
    setRepeat(todo.repeat ?? '')
    setCategory(todo.category ?? '')
    setCost(todo.cost != null ? String(todo.cost) : '')
  }, [todo])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    await updateTodo(todo.id, {
      title: title.trim(),
      due_date: dueDate || null,
      priority: priority || null,
      repeat: repeat || null,
      category: category.trim() || null,
      cost: cost ? parseFloat(cost) : null,
    })
    setLoading(false)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1">
            <Label htmlFor="edit-title">Title</Label>
            <Input
              id="edit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="edit-due">Due Date</Label>
              <Input
                id="edit-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label>Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as typeof priority)}>
                <SelectTrigger>
                  <SelectValue placeholder="None" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label>Repeat</Label>
              <Select value={repeat} onValueChange={(v) => setRepeat(v as typeof repeat)}>
                <SelectTrigger>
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
            <div className="space-y-1">
              <Label htmlFor="edit-cost">Planned Cost ($)</Label>
              <Input
                id="edit-cost"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={cost}
                onChange={(e) => setCost(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="edit-category">Category</Label>
            <Input
              id="edit-category"
              placeholder="e.g. Work, Health, Finance"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !title.trim()}>
              {loading ? 'Saving…' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
