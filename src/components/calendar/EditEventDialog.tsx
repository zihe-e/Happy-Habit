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
import { useCalendarStore } from '@/store/calendarStore'
import { useCalendarSettingsStore } from '@/store/calendarSettingsStore'
import type { CalendarEvent } from '@/lib/database.types'

interface Props {
  event: CalendarEvent
}

export default function EditEventDialog({ event }: Props) {
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState(event.title)
  const [date, setDate] = useState(event.date)
  const [time, setTime] = useState(event.time ?? '')
  const [color, setColor] = useState(event.color ?? '')
  const [memo, setMemo] = useState(event.memo ?? '')
  const [loading, setLoading] = useState(false)
  const updateEvent = useCalendarStore((s) => s.updateEvent)
  const eventCategories = useCalendarSettingsStore((s) => s.settings.eventCategories)

  const selectedColor = color || eventCategories[0]?.color || '#2563eb'

  const handleOpen = (isOpen: boolean) => {
    if (isOpen) {
      setTitle(event.title)
      setDate(event.date)
      setTime(event.time ?? '')
      setColor(event.color ?? '')
      setMemo(event.memo ?? '')
    }
    setOpen(isOpen)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    await updateEvent(event.id, {
      title: title.trim(),
      date,
      time: time || undefined,
      color: selectedColor,
      memo: memo.trim() || undefined,
    })
    setLoading(false)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-6 w-6 text-slate-400 hover:text-accent-500">
          <Pencil size={12} />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Event</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1">
            <Label htmlFor="edit-event-title">Title</Label>
            <Input
              id="edit-event-title"
              placeholder="Event title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label htmlFor="edit-event-date">Date</Label>
              <Input
                id="edit-event-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="edit-event-time">Time (optional)</Label>
              <Input
                id="edit-event-time"
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1">
            <Label htmlFor="edit-event-memo">Memo</Label>
            <textarea
              id="edit-event-memo"
              placeholder="Add a note…"
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring resize-none"
            />
          </div>
          <div className="space-y-2">
            <Label>Category</Label>
            <div className="flex flex-wrap gap-2">
              {eventCategories.map((cat) => (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => setColor(cat.color)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition-all ${
                    selectedColor === cat.color
                      ? 'border-transparent text-white'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                  style={selectedColor === cat.color ? { backgroundColor: cat.color } : {}}
                >
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                  />
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || !title.trim()}>
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
