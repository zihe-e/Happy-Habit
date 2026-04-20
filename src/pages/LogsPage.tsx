import { useState, useEffect, useRef } from 'react'
import { Plus, Star, Pencil, Trash2, BookOpen, ImageIcon, X } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useLogsStore } from '@/store/logsStore'
import { useT, type TranslationKey } from '@/lib/translations/index'
import type { MediaLog } from '@/lib/database.types'

type Category = 'All' | 'Drama' | 'Anime' | 'Comic' | 'Movie' | 'Book' | 'Game' | 'Other'

const CATEGORIES: Category[] = ['All', 'Drama', 'Anime', 'Comic', 'Movie', 'Book', 'Game', 'Other']

const CAT_KEY_MAP: Record<Category, TranslationKey> = {
  All:   'logs_cat_all',
  Drama: 'logs_cat_drama',
  Anime: 'logs_cat_anime',
  Comic: 'logs_cat_comic',
  Movie: 'logs_cat_movie',
  Book:  'logs_cat_book',
  Game:  'logs_cat_game',
  Other: 'logs_cat_other',
}

interface LogForm {
  title: string
  category: string
  start_date: string
  end_date: string
  rating: number
  memo: string
  image_url: string | null
  imageFile: File | null
}

const EMPTY_FORM: LogForm = {
  title: '', category: 'Drama', start_date: '', end_date: '',
  rating: 0, memo: '', image_url: null, imageFile: null,
}

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => onChange(n)}>
          <Star
            size={22}
            className={n <= value ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200 fill-slate-200'}
          />
        </button>
      ))}
    </div>
  )
}

function LogFormDialog({
  initial,
  onSave,
  onClose,
}: {
  initial: LogForm
  onSave: (form: LogForm) => Promise<void>
  onClose: () => void
}) {
  const t = useT()
  const [form, setForm] = useState<LogForm>(initial)
  const [saving, setSaving] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(initial.image_url)
  const fileRef = useRef<HTMLInputElement>(null)

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setForm((f) => ({ ...f, imageFile: file }))
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSubmit = async () => {
    if (!form.title.trim()) return
    setSaving(true)
    await onSave(form)
    setSaving(false)
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-5 space-y-4">
          {/* Image */}
          <div className="flex flex-col items-center">
            <div
              onClick={() => fileRef.current?.click()}
              className="w-28 h-40 rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center cursor-pointer hover:border-accent-400 transition-colors overflow-hidden bg-slate-50"
            >
              {imagePreview ? (
                <img src={imagePreview} alt="" className="w-full h-full object-cover" />
              ) : (
                <>
                  <ImageIcon size={24} className="text-slate-300" />
                  <span className="text-xs text-slate-400 mt-1">{t('logs_image_upload')}</span>
                </>
              )}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
          </div>

          {/* Title */}
          <div>
            <label className="text-xs font-medium text-slate-500">{t('logs_title_label')}</label>
            <input
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-400"
              placeholder={t('logs_title_label')}
            />
          </div>

          {/* Category */}
          <div>
            <label className="text-xs font-medium text-slate-500">{t('logs_category_label')}</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, category: cat }))}
                  className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                    form.category === cat
                      ? 'bg-accent-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {t(CAT_KEY_MAP[cat])}
                </button>
              ))}
            </div>
          </div>

          {/* Period */}
          <div>
            <label className="text-xs font-medium text-slate-500">{t('logs_period_label')}</label>
            <div className="flex gap-2 mt-1">
              <input
                type="date"
                value={form.start_date}
                onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-400"
              />
              <span className="self-center text-slate-400">–</span>
              <input
                type="date"
                value={form.end_date}
                onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))}
                className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-400"
              />
            </div>
          </div>

          {/* Rating */}
          <div>
            <label className="text-xs font-medium text-slate-500">{t('logs_rating_label')}</label>
            <div className="mt-1">
              <StarRating value={form.rating} onChange={(v) => setForm((f) => ({ ...f, rating: v }))} />
            </div>
          </div>

          {/* Memo */}
          <div>
            <label className="text-xs font-medium text-slate-500">{t('logs_memo_label')}</label>
            <textarea
              value={form.memo}
              onChange={(e) => setForm((f) => ({ ...f, memo: e.target.value }))}
              rows={3}
              className="w-full mt-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-400 resize-none"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button onClick={onClose} className="flex-1 py-2 text-sm text-slate-500 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
              {t('cancel')}
            </button>
            <button
              onClick={handleSubmit}
              disabled={!form.title.trim() || saving}
              className="flex-1 py-2 text-sm font-medium bg-accent-600 text-white rounded-lg hover:bg-accent-700 disabled:opacity-50 transition-colors"
            >
              {saving ? '...' : t('logs_save')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function LogCard({ log, onEdit, onDelete }: { log: MediaLog; onEdit: () => void; onDelete: () => void }) {
  const t = useT()
  const [confirmDelete, setConfirmDelete] = useState(false)

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex gap-3 p-3">
      {/* Thumbnail */}
      <div className="w-16 h-24 rounded-lg bg-slate-100 flex-shrink-0 overflow-hidden">
        {log.image_url ? (
          <img src={log.image_url} alt={log.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookOpen size={20} className="text-slate-300" />
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <p className="font-semibold text-slate-800 text-sm line-clamp-2">{log.title}</p>
          <div className="flex gap-1 flex-shrink-0">
            <button onClick={onEdit} className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded transition-colors">
              <Pencil size={13} />
            </button>
            <button onClick={() => setConfirmDelete(true)} className="p-1 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded transition-colors">
              <Trash2 size={13} />
            </button>
          </div>
        </div>

        <span className="inline-block mt-1 px-2 py-0.5 bg-slate-100 text-slate-600 text-xs rounded-full">
          {log.category}
        </span>

        {log.rating && (
          <div className="flex gap-0.5 mt-1">
            {[1,2,3,4,5].map((n) => (
              <Star key={n} size={11} className={n <= log.rating! ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200 fill-slate-200'} />
            ))}
          </div>
        )}

        {(log.start_date || log.end_date) && (
          <p className="text-xs text-slate-400 mt-1">
            {log.start_date ?? '?'} – {log.end_date ?? '?'}
          </p>
        )}

        {log.memo && (
          <p className="text-xs text-slate-500 mt-1 line-clamp-2">{log.memo}</p>
        )}
      </div>

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-5 w-full max-w-xs space-y-4">
            <p className="text-sm font-medium text-slate-800">{t('logs_delete_confirm')}</p>
            <div className="flex gap-2">
              <button onClick={() => setConfirmDelete(false)} className="flex-1 py-2 text-sm border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                {t('cancel')}
              </button>
              <button onClick={() => { setConfirmDelete(false); onDelete() }} className="flex-1 py-2 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors">
                {t('logs_delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function LogsPage() {
  const { user } = useAuthStore()
  const { mediaLogs, fetchLogs, addLog, updateLog, deleteLog, uploadImage, subscribeRealtime } = useLogsStore()
  const t = useT()

  const [filterCat, setFilterCat] = useState<Category>('All')
  const [showAdd, setShowAdd] = useState(false)
  const [editLog, setEditLog] = useState<MediaLog | null>(null)

  useEffect(() => {
    if (!user) return
    fetchLogs(user.id)
    const unsub = subscribeRealtime(user.id)
    return unsub
  }, [user, fetchLogs, subscribeRealtime])

  const filtered = filterCat === 'All'
    ? mediaLogs
    : mediaLogs.filter((l) => l.category === filterCat)

  const handleAdd = async (form: LogForm) => {
    if (!user) return
    let imageUrl: string | null = null
    if (form.imageFile) imageUrl = await uploadImage(user.id, form.imageFile)
    await addLog(user.id, {
      title: form.title,
      category: form.category,
      image_url: imageUrl,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      rating: form.rating || null,
      memo: form.memo || null,
    })
    setShowAdd(false)
  }

  const handleUpdate = async (form: LogForm) => {
    if (!editLog) return
    let imageUrl = form.image_url
    if (form.imageFile) imageUrl = await uploadImage(user!.id, form.imageFile)
    await updateLog(editLog.id, {
      title: form.title,
      category: form.category,
      image_url: imageUrl,
      start_date: form.start_date || null,
      end_date: form.end_date || null,
      rating: form.rating || null,
      memo: form.memo || null,
    })
    setEditLog(null)
  }

  const handleDelete = async (log: MediaLog) => {
    await deleteLog(log.id, log.image_url)
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BookOpen size={22} className="text-accent-600" />
          <h1 className="text-2xl font-bold text-slate-900">{t('logs_title')}</h1>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="flex items-center gap-1.5 px-3 py-2 bg-accent-600 text-white text-sm font-medium rounded-lg hover:bg-accent-700 transition-colors"
        >
          <Plus size={16} />
          {t('logs_add')}
        </button>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCat(cat)}
            className={`flex-none px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filterCat === cat
                ? 'bg-accent-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {t(CAT_KEY_MAP[cat])}
          </button>
        ))}
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <BookOpen size={40} className="text-slate-200 mb-3" />
          <p className="text-slate-500 font-medium">{t('logs_empty')}</p>
          <p className="text-slate-400 text-sm mt-1">{t('logs_empty_hint')}</p>
        </div>
      )}

      {/* Log list */}
      <div className="space-y-3">
        {filtered.map((log) => (
          <LogCard
            key={log.id}
            log={log}
            onEdit={() => setEditLog(log)}
            onDelete={() => handleDelete(log)}
          />
        ))}
      </div>

      {/* Add dialog */}
      {showAdd && (
        <LogFormDialog
          initial={EMPTY_FORM}
          onSave={handleAdd}
          onClose={() => setShowAdd(false)}
        />
      )}

      {/* Edit dialog */}
      {editLog && (
        <LogFormDialog
          initial={{
            title: editLog.title,
            category: editLog.category,
            start_date: editLog.start_date ?? '',
            end_date: editLog.end_date ?? '',
            rating: editLog.rating ?? 0,
            memo: editLog.memo ?? '',
            image_url: editLog.image_url,
            imageFile: null,
          }}
          onSave={handleUpdate}
          onClose={() => setEditLog(null)}
        />
      )}
    </div>
  )
}
