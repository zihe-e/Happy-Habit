import { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pencil, Trash2 } from 'lucide-react'
import { useHabitStore } from '@/store/habitStore'
import { useAuthStore } from '@/store/authStore'
import AddHabitDialog from '@/components/habits/AddHabitDialog'
import EditHabitDialog from '@/components/habits/EditHabitDialog'
import ProgressRing from '@/components/habits/ProgressRing'
import type { Habit } from '@/lib/database.types'
import { useLocale, useT } from '@/lib/translations/index'

const DOW_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate()
}

function toDateStr(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

function dowMon(jsDay: number) {
  // Convert JS getDay() (0=Sun) to Mon=0 … Sun=6
  return (jsDay + 6) % 7
}


export default function HabitsPage() {
  const locale = useLocale()
  const t = useT()
  const now = new Date()
  const todayStr = now.toISOString().split('T')[0]
  const nowYear = now.getFullYear()
  const nowMonth = now.getMonth()

  const [selYear, setSelYear] = useState(now.getFullYear())
  const [selMonth, setSelMonth] = useState(now.getMonth())
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null)

  const user = useAuthStore((s) => s.user)
  const { habits, logs, loading, fetchHabits, fetchLogs, subscribeRealtime, toggleLog, deleteHabit } =
    useHabitStore()

  const daysInMonth = getDaysInMonth(selYear, selMonth)
  const days = useMemo(() => Array.from({ length: daysInMonth }, (_, i) => i + 1), [daysInMonth])
  const monthStart = toDateStr(selYear, selMonth, 1)
  const monthEnd = toDateStr(selYear, selMonth, daysInMonth)

  const isCurrentMonth = selYear === now.getFullYear() && selMonth === now.getMonth()
  const lastVisibleDay = isCurrentMonth ? now.getDate() : daysInMonth

  useEffect(() => {
    if (!user) return
    fetchHabits(user.id)
    const unsub = subscribeRealtime(user.id)
    return unsub
  }, [user, fetchHabits, subscribeRealtime])

  useEffect(() => {
    if (!user) return
    fetchLogs(user.id, monthStart, monthEnd)
  }, [user, monthStart, monthEnd, fetchLogs])

  const isCompleted = (habitId: string, dateStr: string) =>
    logs.some((l) => l.habit_id === habitId && l.completed_date === dateStr)

  const handleToggle = async (habitId: string, dateStr: string) => {
    if (!user) return
    await toggleLog(habitId, user.id, dateStr, isCompleted(habitId, dateStr))
  }

  const prevMonth = () => {
    if (selMonth === 0) { setSelYear((y) => y - 1); setSelMonth(11) }
    else setSelMonth((m) => m - 1)
  }
  const nextMonth = () => {
    if (selMonth === 11) { setSelYear((y) => y + 1); setSelMonth(0) }
    else setSelMonth((m) => m + 1)
  }

  // Group days into Mon–Sun calendar weeks
  const weekGroups = useMemo(() => {
    type DaySlot = { day: number; dateStr: string; dowLabel: string }
    const groups: Array<{ label: string; count: number; slots: DaySlot[] }> = []
    let current: DaySlot[] = []
    let weekNum = 1

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = toDateStr(selYear, selMonth, d)
      const jsDay = new Date(dateStr + 'T00:00:00').getDay()
      const dm = dowMon(jsDay)
      current.push({ day: d, dateStr, dowLabel: DOW_LABELS[dm] })
      if (dm === 6 || d === daysInMonth) {
        groups.push({ label: `WEEK ${weekNum}`, count: current.length, slots: [...current] })
        weekNum++
        current = []
      }
    }
    return groups
  }, [selYear, selMonth, daysInMonth])

  const tableScrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = tableScrollRef.current
    if (!el) return
    if (selYear !== nowYear || selMonth !== nowMonth) {
      el.scrollLeft = 0
      return
    }
    const weekIdx = weekGroups.findIndex((wg) =>
      wg.slots.some((s) => s.dateStr === todayStr)
    )
    const idx = weekIdx === -1 ? weekGroups.length - 1 : weekIdx
    const slotsBeforeWeek = weekGroups
      .slice(0, idx)
      .reduce((acc, wg) => acc + wg.count, 0)
    el.scrollLeft = slotsBeforeWeek * 28 + 40
  }, [selYear, selMonth, weekGroups])

  const habitStats = useMemo(() =>
    habits.map((h) => {
      const completed = logs.filter((l) => l.habit_id === h.id).length
      const goal = h.goal
      const percent = goal > 0 ? Math.round((completed / goal) * 100) : 0
      return { habit: h, completed, goal, percent }
    }).sort((a, b) => b.percent - a.percent),
    [habits, logs]
  )

  const todayPercent = useMemo(() => {
    if (habits.length === 0) return 0
    const done = logs.filter((l) => l.completed_date === todayStr).length
    return Math.round((done / habits.length) * 100)
  }, [habits, logs, todayStr])

  const dailyCompletions = useMemo(() =>
    days.slice(0, lastVisibleDay).map((d) => {
      const dateStr = toDateStr(selYear, selMonth, d)
      return logs.filter((l) => l.completed_date === dateStr).length
    }),
    [days, lastVisibleDay, logs, selYear, selMonth]
  )

  const graphData = useMemo(() => {
    const H = 52, pad = 6, usableH = H - pad * 2
    const max = Math.max(...dailyCompletions, 1)
    const pts = dailyCompletions.map((v, i) => ({
      x: i * 28 + 14,
      y: pad + usableH - (v / max) * usableH,
    }))
    let path = ''
    pts.forEach((p, i) => {
      if (i === 0) { path = `M ${p.x} ${p.y}` }
      else {
        const cx = (pts[i - 1].x + p.x) / 2
        path += ` C ${cx} ${pts[i - 1].y} ${cx} ${p.y} ${p.x} ${p.y}`
      }
    })
    return { pts, path, H }
  }, [dailyCompletions])

  const totalCompleted = logs.length
  const totalPossible = habits.length * daysInMonth
  const monthPercent = totalPossible > 0 ? Math.round((totalCompleted / totalPossible) * 100) : 0

  const top5 = useMemo(() => habitStats.slice(0, 5), [habitStats])

  // Per-week stats: completions, possible, %
  const weeklyStats = useMemo(() =>
    weekGroups.map((wg) => {
      const possible = habits.length * wg.count
      const completed = wg.slots.reduce(
        (sum, s) => sum + logs.filter((l) => l.completed_date === s.dateStr).length,
        0
      )
      const pct = possible > 0 ? Math.round((completed / possible) * 100) : 0
      const dailyBars = wg.slots.map((s) => ({
        dateStr: s.dateStr,
        count: logs.filter((l) => l.completed_date === s.dateStr).length,
      }))
      return { label: wg.label, count: wg.count, completed, possible, pct, dailyBars }
    }),
    [weekGroups, habits, logs]
  )

  const overallWeeklyPct = useMemo(() => {
    const possible = weeklyStats.reduce((s, w) => s + w.possible, 0)
    const completed = weeklyStats.reduce((s, w) => s + w.completed, 0)
    return possible > 0 ? Math.round((completed / possible) * 100) : 0
  }, [weeklyStats])

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>
  }

  return (
    <div className="max-w-screen-xl mx-auto p-4 space-y-5 overflow-x-hidden">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            onClick={prevMonth}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          <div className="text-center px-2">
            <span className="text-2xl font-light text-slate-700 lowercase">
              {new Date(selYear, selMonth).toLocaleDateString(locale, { month: 'long' })}
            </span>
            <span className="text-sm text-slate-400 ml-2">{selYear}</span>
          </div>
          <button
            onClick={nextMonth}
            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
        <AddHabitDialog />
      </div>

      {habits.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-slate-400 text-sm mb-1">{t('habits_no_habits')}</p>
          <p className="text-slate-300 text-xs">{t('habits_no_habits_hint')}</p>
        </div>
      ) : (
        <>
          {/* Stats row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Today donut */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col items-center gap-2">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
                {t('habits_daily_habits')}
              </span>
              <ProgressRing percent={todayPercent} size={110} strokeWidth={11} color="var(--accent-300)">
                <span className="text-xl font-bold text-slate-800">{todayPercent}%</span>
              </ProgressRing>
              <span className="text-xs text-slate-400">{t('habits_today_completion')}</span>
            </div>

            {/* Monthly stats */}
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest block mb-4">
                {t('habits_monthly_progress')}
              </span>
              <div className="space-y-3">
                <div className="text-center">
                  <div className="text-3xl font-bold text-slate-800">{totalCompleted}</div>
                  <div className="text-xs text-slate-400">{t('habits_completed_of', String(totalPossible))}</div>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="h-2 rounded-full bg-accent-300 transition-all duration-500"
                    style={{ width: `${Math.min(monthPercent, 100)}%` }}
                  />
                </div>
                <div className="text-right text-xs font-medium text-slate-500">{monthPercent}%</div>
              </div>
            </div>
          </div>

          {/* Monthly grid — week-grouped with M/T/W/T/F/S/S headers */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto w-full" ref={tableScrollRef}>
              <table className="border-collapse text-xs" style={{ minWidth: 'max-content' }}>
                <thead>
                  {/* Row 1: habit name | goal | WEEK 1 … WEEK N */}
                  <tr style={{ backgroundColor: 'var(--accent-100)' }}>
                    <th
                      rowSpan={2}
                      className="sticky left-0 text-left px-4 py-2.5 font-semibold text-slate-600 min-w-[150px] align-middle"
                      style={{ backgroundColor: 'var(--accent-100)' }}
                    >
                      {t('habits_daily_habits')}
                    </th>
                    <th
                      rowSpan={2}
                      className="px-3 py-2.5 font-semibold text-slate-600 text-center min-w-[44px] align-middle"
                    >
                      {t('habits_goal')}
                    </th>
                    {weekGroups.map((wg) => (
                      <th
                        key={wg.label}
                        colSpan={wg.count}
                        className="py-2 text-center font-semibold text-slate-500 tracking-widest text-[10px] border-l border-accent-200"
                      >
                        {wg.label}
                      </th>
                    ))}
                  </tr>
                  {/* Row 2: day-of-week labels */}
                  <tr style={{ backgroundColor: 'var(--accent-100)' }}>
                    {weekGroups.map((wg) =>
                      wg.slots.map((s) => {
                        const isToday = s.dateStr === todayStr
                        const jsDay = new Date(s.dateStr + 'T00:00:00').getDay()
                        const isWeekend = jsDay === 0 || jsDay === 6
                        return (
                          <th
                            key={s.dateStr}
                            className={`py-1.5 text-center font-normal min-w-[28px] text-[11px] ${
                              isToday
                                ? 'text-accent-600 font-bold'
                                : isWeekend
                                ? 'text-accent-300'
                                : 'text-slate-400'
                            }`}
                          >
                            <div>{s.dowLabel}</div>
                            <div className="text-[9px] text-slate-300">{s.day}</div>
                          </th>
                        )
                      })
                    )}
                  </tr>
                </thead>
                <tbody>
                  {habits.map((habit, idx) => {
                    const rowBg = idx % 2 === 0 ? '#ffffff' : '#f8fafc'
                    return (
                      <tr key={habit.id}>
                        <td
                          className="sticky left-0 px-4 py-2"
                          style={{ backgroundColor: rowBg }}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 rounded-full flex-shrink-0"
                              style={{ backgroundColor: habit.color }}
                            />
                            <span className="text-slate-700 truncate max-w-[80px]">{habit.name}</span>
                            <div className="ml-auto flex items-center gap-0.5 flex-shrink-0">
                              <button
                                onClick={() => setEditingHabit(habit)}
                                className="text-slate-200 hover:text-accent-400 transition-colors"
                              >
                                <Pencil size={10} />
                              </button>
                              <button
                                onClick={() => deleteHabit(habit.id)}
                                className="text-slate-200 hover:text-red-400 transition-colors"
                              >
                                <Trash2 size={11} />
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 py-2 text-center text-slate-400">{habit.goal}</td>
                        {weekGroups.map((wg) =>
                          wg.slots.map((s) => {
                            const done = isCompleted(habit.id, s.dateStr)
                            const isFuture = s.dateStr > todayStr
                            const isToday = s.dateStr === todayStr
                            return (
                              <td key={s.dateStr} className="py-2 text-center" style={{ backgroundColor: rowBg }}>
                                <button
                                  onClick={() => !isFuture && handleToggle(habit.id, s.dateStr)}
                                  disabled={isFuture}
                                  title={s.dateStr}
                                  className={`h-5 w-5 rounded border-2 mx-auto block transition-all ${
                                    done
                                      ? 'border-transparent'
                                      : isToday
                                      ? 'border-dashed border-slate-400'
                                      : 'border-slate-200'
                                  } ${isFuture ? 'opacity-20 cursor-default' : 'cursor-pointer hover:opacity-75'}`}
                                  style={done ? { backgroundColor: habit.color } : undefined}
                                />
                              </td>
                            )
                          })
                        )}
                      </tr>
                    )
                  })}
                </tbody>
                <tfoot>
                  <tr>
                    <td
                      className="sticky left-0 px-4 py-1 text-[10px] font-semibold text-slate-400 uppercase tracking-widest bg-white border-t border-slate-100"
                    >
                      {t('habits_progress')}
                    </td>
                    <td className="border-t border-slate-100" />
                    <td colSpan={daysInMonth} className="p-0 border-t border-slate-100">
                      <svg width={daysInMonth * 28} height={graphData.H} style={{ display: 'block' }}>
                        {graphData.pts.length >= 2 && (
                          <path
                            d={graphData.path}
                            fill="none"
                            stroke="var(--accent-400)"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                        {graphData.pts.map((p, i) => (
                          <circle key={i} cx={p.x} cy={p.y} r={2.5} fill="var(--accent-400)" />
                        ))}
                      </svg>
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* Bottom section: habit progress + top 5 */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Habit progress bars */}
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
                  {t('habits_habit_progress')}
                </span>
                <span className="text-xs text-slate-400">{totalCompleted} / {totalPossible}</span>
              </div>
              <div className="space-y-4">
                {habitStats.map(({ habit, completed, goal, percent }) => (
                  <div key={habit.id}>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs text-slate-600 flex items-center gap-1.5">
                        <span
                          className="h-2 w-2 rounded-full flex-shrink-0"
                          style={{ backgroundColor: habit.color }}
                        />
                        {habit.name}
                      </span>
                      <span className="text-xs font-medium text-slate-500">{percent}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(percent, 100)}%`,
                          backgroundColor: habit.color,
                        }}
                      />
                    </div>
                    <div className="text-right text-[10px] text-slate-300 mt-0.5">
                      {completed} / {goal}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              {/* Top 5 */}
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest block mb-3">
                  {t('habits_top5')}
                </span>
                <div className="space-y-2.5">
                  {top5.map(({ habit, percent }, i) => (
                    <div key={habit.id} className="flex items-center gap-3">
                      <span className="text-[11px] font-medium text-slate-400 w-4 text-center">
                        {i + 1}
                      </span>
                      <span
                        className="h-2 w-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: habit.color }}
                      />
                      <span className="text-xs text-slate-700 flex-1 truncate">{habit.name}</span>
                      <span className="text-xs text-slate-400">{percent}%</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weekly bar breakdown */}
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest block mb-3">
                  {t('habits_weekly_breakdown')}
                </span>
                <div className="flex gap-3 items-end">
                  {weeklyStats.map((ws) => (
                    <div key={ws.label} className="flex-1 text-center">
                      <div className="flex items-end justify-center gap-px mb-1" style={{ height: 48 }}>
                        {ws.dailyBars.map((b, i) => {
                          const barH = habits.length > 0
                            ? Math.max((b.count / habits.length) * 44, b.count > 0 ? 4 : 0)
                            : 0
                          return (
                            <div
                              key={i}
                              className="flex-1 rounded-sm"
                              style={{ height: barH, backgroundColor: 'var(--accent-300)' }}
                            />
                          )
                        })}
                      </div>
                      <div className="text-[10px] font-semibold text-slate-500">
                        {ws.label.replace('WEEK ', 'W')}
                      </div>
                      <div className="text-[10px] text-slate-400">{ws.pct}%</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Weekly progress donuts */}
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <div className="flex items-center gap-2 mb-5">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-widest">
                {t('habits_weekly_progress')}
              </span>
              <span className="text-xs text-slate-300">{t('habits_completion_rate')}</span>
            </div>
            <div className="flex items-center gap-6 overflow-x-auto">
              {/* Overall donut */}
              <div className="flex flex-col items-center gap-2 flex-shrink-0">
                <ProgressRing percent={overallWeeklyPct} size={100} strokeWidth={10} color="var(--accent-400)">
                  <span className="text-lg font-bold text-slate-800">{overallWeeklyPct}%</span>
                </ProgressRing>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest">{t('habits_overall')}</span>
                <span className="text-[10px] text-slate-300">
                  {weeklyStats.reduce((s, w) => s + w.completed, 0)} /{' '}
                  {weeklyStats.reduce((s, w) => s + w.possible, 0)}
                </span>
              </div>

              {/* Divider */}
              <div className="h-20 w-px bg-slate-100 flex-shrink-0" />

              {/* Per-week donuts */}
              <div className="flex gap-6 flex-wrap">
                {weeklyStats.map((ws) => {
                  const ringColor = ws.pct >= 80 ? 'var(--accent-500)' : ws.pct >= 50 ? 'var(--accent-300)' : '#cbd5e1'
                  return (
                    <div key={ws.label} className="flex flex-col items-center gap-1.5">
                      <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">
                        {ws.label}
                      </span>
                      <ProgressRing percent={ws.pct} size={72} strokeWidth={8} color={ringColor}>
                        <span className="text-sm font-bold text-slate-700">{ws.pct}%</span>
                      </ProgressRing>
                      <span className="text-[10px] text-slate-300">
                        {ws.completed} / {ws.possible}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {editingHabit && (
        <EditHabitDialog
          habit={editingHabit}
          open={true}
          onOpenChange={(open) => { if (!open) setEditingHabit(null) }}
        />
      )}
    </div>
  )
}
