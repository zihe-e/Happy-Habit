import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Smile } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useMoodStore } from '@/store/moodStore'
import { useT } from '@/lib/translations/index'

const EMOJIS = [
  '😄','😊','😌','😍','🥳','😎','🤩','😁',
  '😐','😑','😶','🙄','😒','😔','😞','😢',
  '😭','😡','🤬','😤','😩','😫','🥺','😰',
  '🤒','🤕','🥴','😴','🤔','🫡','🥰','🫶',
]

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

interface DayEntry {
  date: string
  emoji: string
  note: string | null
  id: string
}

export default function MoodPage() {
  const { user } = useAuthStore()
  const { moodLogs, fetchLogs, upsertMoodLog, deleteMoodLog, subscribeRealtime } = useMoodStore()
  const t = useT()

  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth() + 1)
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [pickerEmoji, setPickerEmoji] = useState('')
  const [pickerNote, setPickerNote] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!user) return
    fetchLogs(user.id, year, month)
    const unsub = subscribeRealtime(user.id)
    return unsub
  }, [user, year, month, fetchLogs, subscribeRealtime])

  const logMap = new Map<string, DayEntry>(
    moodLogs.map((l) => [l.date, { date: l.date, emoji: l.emoji, note: l.note, id: l.id }])
  )

  const firstDay = new Date(year, month - 1, 1).getDay()
  const daysInMonth = new Date(year, month, 0).getDate()

  const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`

  const openPicker = (dateStr: string) => {
    const existing = logMap.get(dateStr)
    setSelectedDate(dateStr)
    setPickerEmoji(existing?.emoji ?? '')
    setPickerNote(existing?.note ?? '')
  }

  const closePicker = () => {
    setSelectedDate(null)
    setPickerEmoji('')
    setPickerNote('')
  }

  const handleSave = async () => {
    if (!user || !selectedDate || !pickerEmoji) return
    setSaving(true)
    await upsertMoodLog(user.id, selectedDate, pickerEmoji, pickerNote)
    setSaving(false)
    closePicker()
  }

  const handleDelete = async () => {
    if (!user || !selectedDate) return
    const entry = logMap.get(selectedDate)
    if (!entry) return
    await deleteMoodLog(entry.id)
    closePicker()
  }

  const prevMonth = () => {
    if (month === 1) { setYear((y) => y - 1); setMonth(12) }
    else setMonth((m) => m - 1)
  }

  const nextMonth = () => {
    if (month === 12) { setYear((y) => y + 1); setMonth(1) }
    else setMonth((m) => m + 1)
  }

  const calendarCells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const todayEntry = logMap.get(todayStr)

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <Smile size={22} className="text-accent-600" />
        <h1 className="text-2xl font-bold text-slate-900">{t('mood_title')}</h1>
      </div>

      {/* Today quick entry */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-700">{t('mood_today')}</p>
            <p className="text-xs text-slate-400">{todayStr}</p>
          </div>
          <button
            onClick={() => openPicker(todayStr)}
            className="flex items-center gap-2 px-3 py-2 bg-accent-50 hover:bg-accent-100 text-accent-700 rounded-lg text-sm font-medium transition-colors"
          >
            <span className="text-xl">{todayEntry?.emoji ?? '+'}</span>
            {!todayEntry && <span>{t('mood_pick_emoji')}</span>}
          </button>
        </div>
        {todayEntry?.note && (
          <p className="text-xs text-slate-500 mt-2 border-t border-slate-100 pt-2">{todayEntry.note}</p>
        )}
      </div>

      {/* Calendar */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        {/* Month nav */}
        <div className="flex items-center justify-between mb-4">
          <button onClick={prevMonth} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ChevronLeft size={18} />
          </button>
          <span className="font-semibold text-slate-800">
            {new Date(year, month - 1).toLocaleString('default', { month: 'long', year: 'numeric' })}
          </span>
          <button onClick={nextMonth} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
            <ChevronRight size={18} />
          </button>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 mb-1">
          {DAYS_OF_WEEK.map((d) => (
            <div key={d} className="text-center text-xs font-medium text-slate-400 py-1">{d}</div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-y-1">
          {calendarCells.map((day, i) => {
            if (!day) return <div key={i} />
            const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const entry = logMap.get(dateStr)
            const isToday = dateStr === todayStr

            return (
              <button
                key={dateStr}
                onClick={() => openPicker(dateStr)}
                className={`flex flex-col items-center justify-center aspect-square rounded-xl transition-colors hover:bg-accent-50 ${
                  isToday ? 'ring-2 ring-accent-400' : ''
                }`}
              >
                <span className="text-xs text-slate-500">{day}</span>
                <span className="text-lg leading-none mt-0.5">
                  {entry?.emoji ?? <span className="text-slate-200">·</span>}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Emoji picker dialog */}
      {selectedDate && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center p-4" onClick={closePicker}>
          <div className="bg-white rounded-2xl w-full max-w-sm p-5 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div>
              <h3 className="font-semibold text-slate-800">{t('mood_dialog_title')}</h3>
              <p className="text-xs text-slate-400">{selectedDate}</p>
            </div>

            {/* Emoji grid */}
            <div className="grid grid-cols-8 gap-1">
              {EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => setPickerEmoji(emoji)}
                  className={`text-2xl p-1 rounded-lg transition-colors ${
                    pickerEmoji === emoji ? 'bg-accent-100 ring-2 ring-accent-400' : 'hover:bg-slate-100'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>

            {/* Note */}
            <textarea
              value={pickerNote}
              onChange={(e) => setPickerNote(e.target.value)}
              placeholder={t('mood_note_placeholder')}
              rows={3}
              className="w-full text-sm border border-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-accent-400 resize-none"
            />

            <div className="flex gap-2">
              {logMap.has(selectedDate) && (
                <button
                  onClick={handleDelete}
                  className="px-3 py-2 text-sm text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  {t('mood_delete')}
                </button>
              )}
              <div className="flex-1" />
              <button onClick={closePicker} className="px-3 py-2 text-sm text-slate-500 hover:bg-slate-100 rounded-lg transition-colors">
                {t('cancel')}
              </button>
              <button
                onClick={handleSave}
                disabled={!pickerEmoji || saving}
                className="px-4 py-2 bg-accent-600 text-white text-sm font-medium rounded-lg hover:bg-accent-700 disabled:opacity-50 transition-colors"
              >
                {saving ? '...' : t('mood_save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
