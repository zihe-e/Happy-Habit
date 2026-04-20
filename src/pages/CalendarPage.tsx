import { useEffect, useState } from 'react'
import { ChevronLeft, ChevronRight, Clock, Trash2 } from 'lucide-react'
import EditEventDialog from '@/components/calendar/EditEventDialog'
import { Button } from '@/components/ui/button'
import { useCalendarStore } from '@/store/calendarStore'
import { useTodoStore } from '@/store/todoStore'
import { useBudgetStore } from '@/store/budgetStore'
import { useAuthStore } from '@/store/authStore'
import { useCalendarSettingsStore } from '@/store/calendarSettingsStore'
import AddEventDialog from '@/components/calendar/AddEventDialog'
import CalendarSettingsDialog from '@/components/calendar/CalendarSettingsDialog'
import SchedulingModule from '@/components/calendar/SchedulingModule'
import AddTodoDialog from '@/components/todo/AddTodoDialog'
import EditTodoDialog from '@/components/todo/EditTodoDialog'
import type { Todo } from '@/lib/database.types'
import { useLocale, useT } from '@/lib/translations/index'

export default function CalendarPage() {
  const locale = useLocale()
  const t = useT()
  const user = useAuthStore((s) => s.user)
  const { events, fetchEvents, subscribeRealtime: subCalendar, deleteEvent } = useCalendarStore()
  const { todos, fetchTodos, subscribeRealtime: subTodos, deleteTodo, toggleTodo } = useTodoStore()
  const { transactions, fetchTransactions, subscribeRealtime: subBudget } = useBudgetStore()
  const fetchCalendarSettings = useCalendarSettingsStore((s) => s.fetchSettings)

  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null)

  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())

  useEffect(() => {
    if (!user) return
    fetchEvents(user.id)
    fetchTodos(user.id)
    fetchTransactions(user.id)
    fetchCalendarSettings(user.id)
    const u1 = subCalendar(user.id)
    const u2 = subTodos(user.id)
    const u3 = subBudget(user.id)
    return () => { u1(); u2(); u3() }
  }, [user, fetchEvents, fetchTodos, fetchTransactions, fetchCalendarSettings, subCalendar, subTodos, subBudget])

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear((y) => y - 1) }
    else setViewMonth((m) => m - 1)
  }

  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear((y) => y + 1) }
    else setViewMonth((m) => m + 1)
  }

  const DAY_HEADERS = Array.from({ length: 7 }, (_, i) =>
    new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(new Date(2024, 0, 7 + i))
  )

  const monthLabel = new Date(viewYear, viewMonth).toLocaleDateString(locale, {
    month: 'long', year: 'numeric',
  })

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay()
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()

  const getDateStr = (day: number) => {
    const m = String(viewMonth + 1).padStart(2, '0')
    const d = String(day).padStart(2, '0')
    return `${viewYear}-${m}-${d}`
  }

  const getEventsForDay = (dateStr: string) => events.filter((e) => e.date === dateStr)
  const getTodosForDay = (dateStr: string) => todos.filter((t) => t.due_date === dateStr)
  const getExpenseForDay = (dateStr: string) =>
    transactions
      .filter((tx) => tx.type === 'expense' && tx.date === dateStr)
      .reduce((s, tx) => s + tx.amount, 0)

  const selectedDayTodos = selectedDate ? getTodosForDay(selectedDate) : []
  const selectedDayCompleted = selectedDayTodos.filter((t) => t.completed).length
  const selectedDayPlannedCost = selectedDayTodos.reduce((s, t) => s + (t.cost ?? 0), 0)
  const selectedDayExpenses = selectedDate ? getExpenseForDay(selectedDate) : 0
  const selectedDayEvents = selectedDate ? getEventsForDay(selectedDate) : []

  const formatDateLabel = (dateStr: string) =>
    new Date(dateStr + 'T00:00:00').toLocaleDateString(locale, {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    })

  const todayTodos = getTodosForDay(todayStr)

  const PRIORITY_BADGE: Record<string, string> = {
    high: 'bg-red-100 text-red-700',
    medium: 'bg-yellow-100 text-yellow-700',
    low: 'bg-slate-100 text-slate-600',
  }

  return (
    <div className="max-w-6xl mx-auto p-4">
      <div className="md:grid md:grid-cols-[1fr_380px] md:gap-6 space-y-4 md:space-y-0">
        {/* ── Left column ── */}
        <div className="space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{t('nav_calendar')}</h1>
              <p className="text-sm text-slate-500">{events.length} {t('calendar_events').toLowerCase()}</p>
            </div>
            <div className="flex gap-2">
              <CalendarSettingsDialog />
              <AddEventDialog />
            </div>
          </div>

          {/* Calendar grid */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <div className="flex items-center justify-between mb-4">
              <Button variant="ghost" size="icon" onClick={prevMonth}>
                <ChevronLeft size={18} />
              </Button>
              <h2 className="text-base font-semibold text-slate-800">{monthLabel}</h2>
              <Button variant="ghost" size="icon" onClick={nextMonth}>
                <ChevronRight size={18} />
              </Button>
            </div>

            {/* Day headers */}
            <div className="grid grid-cols-7 mb-1">
              {DAY_HEADERS.map((d) => (
                <div key={d} className="text-center text-xs text-slate-400 font-medium py-1">
                  {d}
                </div>
              ))}
            </div>

            {/* Day cells */}
            <div className="grid grid-cols-7 gap-0.5">
              {Array.from({ length: firstDayOfMonth }).map((_, i) => (
                <div key={`empty-${i}`} />
              ))}

              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const dateStr = getDateStr(day)
                const dayEvents = getEventsForDay(dateStr)
                const dayTodos = getTodosForDay(dateStr)
                const dayExpense = getExpenseForDay(dateStr)
                const isToday = dateStr === todayStr
                const isSelected = dateStr === selectedDate

                return (
                  <button
                    key={day}
                    onClick={() => setSelectedDate(dateStr === selectedDate ? null : dateStr)}
                    className={`
                      aspect-square flex flex-col items-start justify-start pt-1 px-1 rounded-lg
                      transition-colors relative text-left
                      ${isToday ? 'bg-accent-600 text-white font-bold' : ''}
                      ${isSelected && !isToday ? 'bg-accent-50 ring-1 ring-accent-300' : ''}
                      ${!isToday && !isSelected ? 'hover:bg-slate-100 text-slate-700' : ''}
                    `}
                  >
                    <span className="text-xs leading-none">{day}</span>
                    {dayTodos.length > 0 && (
                      <span className={`text-[9px] leading-tight ${isToday ? 'text-accent-100' : 'text-slate-500'}`}>
                        {dayTodos.length} task{dayTodos.length > 1 ? 's' : ''}
                      </span>
                    )}
                    {dayExpense > 0 && (
                      <span className={`text-[9px] leading-tight ${isToday ? 'text-accent-100' : 'text-emerald-600'}`}>
                        ${dayExpense % 1 === 0 ? dayExpense : dayExpense.toFixed(0)}
                      </span>
                    )}
                    {dayEvents.length > 0 && (
                      <div className="flex gap-0.5 mt-0.5 flex-wrap">
                        {dayEvents.slice(0, 2).map((e) => (
                          <span
                            key={e.id}
                            className="h-1 w-1 rounded-full"
                            style={{ backgroundColor: isToday ? 'white' : e.color }}
                          />
                        ))}
                      </div>
                    )}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Legend */}
          <div className="flex gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-accent-600" />
              Events
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-accent-400" />
              Tasks
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              Spending
            </div>
          </div>

          {/* Selected Day Summary */}
          {selectedDate && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4 space-y-3">
              <h3 className="text-sm font-semibold text-slate-700">Selected Day Summary</h3>
              <p className="text-xs text-slate-500">{formatDateLabel(selectedDate)}</p>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-slate-50 rounded-lg p-2.5">
                  <p className="text-[11px] text-slate-400 uppercase tracking-wide">Tasks</p>
                  <p className="font-semibold text-slate-800">{selectedDayTodos.length}</p>
                  <p className="text-[11px] text-slate-500">{selectedDayCompleted} completed</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-2.5">
                  <p className="text-[11px] text-slate-400 uppercase tracking-wide">Budget</p>
                  <p className="font-semibold text-slate-800">${selectedDayPlannedCost.toFixed(2)}</p>
                  <p className="text-[11px] text-emerald-600">spent ${selectedDayExpenses.toFixed(2)}</p>
                </div>
              </div>

              {selectedDayEvents.length > 0 && (
                <div>
                  <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-1.5">Events</p>
                  <div className="space-y-1.5">
                    {selectedDayEvents.map((event) => (
                      <div
                        key={event.id}
                        className="flex items-center gap-2 rounded-lg border border-slate-100 px-3 py-1.5 bg-white"
                      >
                        <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: event.color }} />
                        <span className="text-sm font-medium flex-1 truncate">{event.title}</span>
                        {event.time && (
                          <span className="flex items-center gap-1 text-xs text-slate-400">
                            <Clock size={10} />
                            {event.time}
                          </span>
                        )}
                        <EditEventDialog event={event} />
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-5 w-5 text-slate-400 hover:text-red-500"
                          onClick={() => deleteEvent(event.id)}
                        >
                          <Trash2 size={11} />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Today's Quick View */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-sm font-semibold text-slate-700 mb-2">
              Today's Quick View
              <span className="ml-2 text-xs font-normal text-slate-400">
                {new Date(todayStr + 'T00:00:00').toLocaleDateString(locale, { month: 'long', day: 'numeric' })}
              </span>
            </h3>
            {todayTodos.length === 0 ? (
              <p className="text-sm text-slate-400">No tasks for today</p>
            ) : (
              <ul className="space-y-1.5">
                {todayTodos.map((t) => (
                  <li key={t.id} className="flex items-center gap-2 text-sm">
                    <span className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${t.completed ? 'bg-green-500' : 'bg-accent-400'}`} />
                    <span className={t.completed ? 'line-through text-slate-400 flex-1 truncate' : 'text-slate-700 flex-1 truncate'}>
                      {t.title}
                    </span>
                    {t.priority && (
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${PRIORITY_BADGE[t.priority]}`}>
                        {t.priority}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* ── Right column — Scheduling Module ── */}
        <div className="min-h-[500px] md:min-h-0">
          <SchedulingModule
            todos={todos}
            selectedDate={selectedDate}
            transactions={transactions}
            onAdd={() => setAddDialogOpen(true)}
            onEdit={(todo) => setEditingTodo(todo)}
            onDelete={(id) => deleteTodo(id)}
            onToggleComplete={(id, completed) => toggleTodo(id, completed)}
            onRefresh={() => user && fetchTodos(user.id)}
            onShowTodo={() => {}}
          />
        </div>
      </div>

      {/* Dialogs */}
      <AddTodoDialog
        open={addDialogOpen}
        defaultDate={selectedDate ?? undefined}
        onOpenChange={setAddDialogOpen}
      />
      {editingTodo && (
        <EditTodoDialog
          todo={editingTodo}
          open={!!editingTodo}
          onOpenChange={(v) => { if (!v) setEditingTodo(null) }}
        />
      )}
    </div>
  )
}
