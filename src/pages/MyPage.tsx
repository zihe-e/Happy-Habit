import { useState, useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useAppSettingsStore } from '@/store/appSettingsStore'
import { useTabSettingsStore } from '@/store/tabSettingsStore'
import type { AccentColor } from '@/store/appSettingsStore'
import { useNavigate } from 'react-router-dom'
import { User, LogOut, Mail, Globe, RefreshCw, Palette, LayoutGrid, GripVertical, Calendar, Heart, Star, DollarSign, Newspaper, TrendingUp, Smile, BookOpen, type LucideIcon } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { LANGUAGE_OPTIONS, useT, type SupportedLanguage, type TranslationKey } from '@/lib/translations/index'
import { CURRENCIES, type CurrencyCode } from '@/lib/currencies'
import type { AppSettings } from '@/store/appSettingsStore'
import type { TabConfig } from '@/lib/database.types'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

const ICON_MAP: Record<string, LucideIcon> = {
  Calendar, Heart, Star, DollarSign, Newspaper, TrendingUp, Smile, BookOpen,
}

function SortableTabRow({
  tab,
  onToggle,
  t,
}: {
  tab: TabConfig
  onToggle: (id: string) => void
  t: (key: TranslationKey) => string
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: tab.id })
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  }
  const Icon = ICON_MAP[tab.iconName] ?? Calendar

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 py-3 px-1 border-b border-slate-100 last:border-0"
    >
      <button
        {...attributes}
        {...listeners}
        className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing touch-none"
      >
        <GripVertical size={16} />
      </button>
      <Icon size={16} className="text-slate-500 flex-shrink-0" />
      <span className="flex-1 text-sm font-medium text-slate-700">
        {t(tab.labelKey as TranslationKey)}
      </span>
      <Switch
        checked={tab.enabled}
        onCheckedChange={() => onToggle(tab.id)}
      />
    </div>
  )
}

export default function MyPage() {
  const { user, signOut } = useAuthStore()
  const navigate = useNavigate()
  const t = useT()

  const { settings, saveSettings, setAccentColor, fetchExchangeRates, ratesLoading, exchangeRates } =
    useAppSettingsStore()
  const { tabs, toggleTab, reorderTabs } = useTabSettingsStore()

  const [local, setLocal] = useState<AppSettings>(settings)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    setLocal(settings)
  }, [settings])

  const isDirty =
    local.language !== settings.language ||
    local.currency !== settings.currency ||
    local.baseCurrency !== settings.baseCurrency ||
    local.useExchangeRate !== settings.useExchangeRate

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    try {
      await saveSettings(user.id, local)
      if (local.useExchangeRate && local.baseCurrency !== local.currency) {
        await fetchExchangeRates()
      }
    } finally {
      setSaving(false)
    }
  }

  const handleSignOut = async () => {
    await signOut()
    navigate('/login')
  }

  const ratesAvailable = settings.useExchangeRate && Object.keys(exchangeRates).length > 0

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    if (!user) return
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = tabs.findIndex((t) => t.id === active.id)
    const newIndex = tabs.findIndex((t) => t.id === over.id)
    const reordered = arrayMove(tabs, oldIndex, newIndex)
    reorderTabs(user.id, reordered)
  }

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t('my_title')}</h1>
        <p className="text-sm text-slate-500">{t('my_subtitle')}</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-accent-100 flex items-center justify-center">
            <User size={28} className="text-accent-600" />
          </div>
          <div>
            <p className="font-semibold text-slate-800">{user?.user_metadata?.full_name ?? 'User'}</p>
            <div className="flex items-center gap-1.5 text-sm text-slate-500 mt-0.5">
              <Mail size={13} />
              <span>{user?.email}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Language & Currency Settings */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Globe size={16} className="text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-700">{t('language_currency_section')}</h2>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-500">{t('language_label')}</label>
          <Select
            value={local.language}
            onValueChange={(v) => setLocal((p) => ({ ...p, language: v as SupportedLanguage }))}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LANGUAGE_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-500">{t('base_currency_label')}</label>
          <p className="text-xs text-slate-400">{t('base_currency_hint')}</p>
          <Select
            value={local.baseCurrency}
            onValueChange={(v) => setLocal((p) => ({ ...p, baseCurrency: v as CurrencyCode }))}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((c) => (
                <SelectItem key={c.code} value={c.code}>
                  {c.symbol} {c.name} ({c.code})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-500">{t('display_currency_label')}</label>
          <Select
            value={local.currency}
            onValueChange={(v) => setLocal((p) => ({ ...p, currency: v as CurrencyCode }))}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((c) => (
                <SelectItem key={c.code} value={c.code}>
                  {c.symbol} {c.name} ({c.code})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {local.baseCurrency !== local.currency && (
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-700">{t('exchange_rate_toggle')}</p>
                <p className="text-xs text-slate-400 mt-0.5">{t('exchange_rate_hint')}</p>
              </div>
              <Switch
                checked={local.useExchangeRate}
                onCheckedChange={(v) => setLocal((p) => ({ ...p, useExchangeRate: v }))}
              />
            </div>
            {ratesAvailable && (
              <div className="flex items-center gap-1.5 text-xs text-green-600 pt-1">
                <RefreshCw size={11} />
                <span>{t('rates_updated')}</span>
              </div>
            )}
            {ratesLoading && (
              <p className="text-xs text-slate-400 pt-1">{t('updating_rates')}</p>
            )}
          </div>
        )}

        {isDirty && (
          <Button onClick={handleSave} disabled={saving} className="w-full">
            {saving ? '...' : t('save')}
          </Button>
        )}
      </div>

      {/* Appearance */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Palette size={16} className="text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-700">{t('appearance_section')}</h2>
        </div>
        <div className="space-y-2 pb-1">
          <label className="text-xs font-medium text-slate-500">{t('accent_color_label')}</label>
          <div className="flex flex-wrap gap-3">
            {(
              [
                { color: 'blue',   hex: '#2563eb', label: 'Blue'   },
                { color: 'purple', hex: '#9333ea', label: 'Purple' },
                { color: 'green',  hex: '#16a34a', label: 'Green'  },
                { color: 'rose',   hex: '#e11d48', label: 'Rose'   },
                { color: 'pink',   hex: '#db2777', label: 'Pink'   },
                { color: 'yellow', hex: '#eab308', label: 'Yellow' },
                { color: 'black',  hex: '#343a40', label: 'Black'  },
              ] as { color: AccentColor; hex: string; label: string }[]
            ).map(({ color, hex, label }) => (
              <button
                key={color}
                title={label}
                onClick={() => user && setAccentColor(user.id, color)}
                className={`w-8 h-8 rounded-full transition-transform hover:scale-110 ${
                  settings.accentColor === color
                    ? 'ring-2 ring-offset-2 ring-slate-400 scale-110'
                    : ''
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Tab Management */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-2">
          <LayoutGrid size={16} className="text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-700">{t('tabs_section_title')}</h2>
        </div>
        <p className="text-xs text-slate-400">{t('tabs_section_hint')}</p>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={tabs.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            {tabs.map((tab) => (
              <SortableTabRow
                key={tab.id}
                tab={tab}
                onToggle={(id) => user && toggleTab(user.id, id)}
                t={t}
              />
            ))}
          </SortableContext>
        </DndContext>
        <p className="text-xs text-slate-400 text-center pt-1">{t('tabs_drag_hint')}</p>
      </div>

      {/* Sign Out */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        <button
          onClick={handleSignOut}
          className="w-full flex items-center gap-3 px-4 py-3.5 text-sm text-red-600 hover:bg-red-50 rounded-xl transition-colors"
        >
          <LogOut size={16} />
          {t('sign_out')}
        </button>
      </div>
    </div>
  )
}
