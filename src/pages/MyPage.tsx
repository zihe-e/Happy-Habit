import { useState, useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useAppSettingsStore } from '@/store/appSettingsStore'
import { useNavigate } from 'react-router-dom'
import { User, LogOut, Mail, Globe, RefreshCw } from 'lucide-react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { LANGUAGE_OPTIONS, useT, type SupportedLanguage } from '@/lib/translations/index'
import { CURRENCIES, type CurrencyCode } from '@/lib/currencies'
import type { AppSettings } from '@/store/appSettingsStore'

export default function MyPage() {
  const { user, signOut } = useAuthStore()
  const navigate = useNavigate()
  const t = useT()

  const { settings, saveSettings, fetchExchangeRates, ratesLoading, exchangeRates } =
    useAppSettingsStore()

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

  const ratesAvailable =
    settings.useExchangeRate && Object.keys(exchangeRates).length > 0

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{t('my_title')}</h1>
        <p className="text-sm text-slate-500">{t('my_subtitle')}</p>
      </div>

      {/* Profile Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center">
            <User size={28} className="text-blue-600" />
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

        {/* Language */}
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

        {/* Base Currency */}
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

        {/* Display Currency */}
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

        {/* Exchange Rate Toggle */}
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

        {/* Save Button */}
        {isDirty && (
          <Button onClick={handleSave} disabled={saving} className="w-full">
            {saving ? '...' : t('save')}
          </Button>
        )}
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
