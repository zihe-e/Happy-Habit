import { useState } from 'react'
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
import { useAuthStore } from '@/store/authStore'

interface Props {
  defaultDate?: string
  open: boolean
  onOpenChange: (v: boolean) => void
}

export default function AddTodoDialog({ defaultDate, open, onOpenChange }: Props) {
  const addTodo = useTodoStore((s) => s.addTodo)
  const user = useAuthStore((s) => s.user)

  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState(defaultDate ?? '')
  const [priority, setPriority] = useState<'high' | 'medium' | 'low' | ''>('')
  const [repeat, setRepeat] = useState<'daily' | 'weekly' | 'monthly' | 'none' | ''>('')
  const [category, setCategory] = useState('')
  const [cost, setCost] = useState('')
  const [loading, setLoading] = useState(false)

  const reset = () => {
    setTitle('')
    setDueDate(defaultDate ?? '')
    setPriority('')
    setRepeat('')
    setCategory('')
    setCost('')
  }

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
    reset()
    setLoading(false)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v) }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1">
            <Label htmlFor="add-title">Title</Label>
            <Input
              id="add-title"
              placeholder="Task title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="add-due">Due Date</Label>
              <Input
                id="add-due"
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
              <Label htmlFor="add-cost">Planned Cost ($)</Label>
              <Input
                id="add-cost"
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
            <Label htmlFor="add-category">Category</Label>
            <Input
              id="add-category"
              placeholder="e.g. Work, Health, Finance"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={() => { reset(); onOpenChange(false) }}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !title.trim()}>
              {loading ? 'Adding…' : 'Add Task'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
