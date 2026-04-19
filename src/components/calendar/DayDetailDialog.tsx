import { Trash2, Clock } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useCalendarStore } from '@/store/calendarStore'
import { useTodoStore } from '@/store/todoStore'
import AddEventDialog from './AddEventDialog'

interface Props {
  date: string | null
  onClose: () => void
}

export default function DayDetailDialog({ date, onClose }: Props) {
  const events = useCalendarStore((s) => s.events)
  const deleteEvent = useCalendarStore((s) => s.deleteEvent)
  const todos = useTodoStore((s) => s.todos)

  if (!date) return null

  const dayEvents = events.filter((e) => e.date === date)
  const dayTodos = todos.filter((t) => t.due_date === date)

  const formatDate = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    })

  return (
    <Dialog open={!!date} onOpenChange={(open) => { if (!open) onClose() }}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{formatDate(date)}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 mt-2">
          {/* Events */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-semibold text-slate-700">Events</h3>
              <AddEventDialog defaultDate={date} />
            </div>
            {dayEvents.length === 0 ? (
              <p className="text-sm text-slate-400">No events</p>
            ) : (
              <div className="space-y-2">
                {dayEvents.map((event) => (
                  <div
                    key={event.id}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 bg-white"
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: event.color }}
                    />
                    <span className="text-sm font-medium flex-1">{event.title}</span>
                    {event.time && (
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Clock size={10} />
                        {event.time}
                      </span>
                    )}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-slate-400 hover:text-red-500"
                      onClick={() => deleteEvent(event.id)}
                    >
                      <Trash2 size={12} />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Todos due this day */}
          {dayTodos.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-700 mb-2">Tasks Due</h3>
              <div className="space-y-2">
                {dayTodos.map((todo) => (
                  <div
                    key={todo.id}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 bg-white"
                  >
                    <div
                      className={`h-2.5 w-2.5 rounded-full flex-shrink-0 ${
                        todo.completed ? 'bg-green-500' : 'bg-blue-400'
                      }`}
                    />
                    <span
                      className={`text-sm flex-1 ${
                        todo.completed ? 'line-through text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {todo.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
