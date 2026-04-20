import { create } from 'zustand'
import { supabase } from '@/lib/supabase'
import type { SupportedLanguage } from '@/lib/translations/index'
import type { CurrencyCode } from '@/lib/currencies'
import { CURRENCY_MAP } from '@/lib/currencies'

export type AccentColor = 'blue' | 'purple' | 'green' | 'rose' | 'pink' | 'yellow' | 'black'

export interface AppSettings {
  language: SupportedLanguage
  currency: CurrencyCode
  baseCurrency: CurrencyCode
  useExchangeRate: boolean
  accentColor: AccentColor
}

const DEFAULT_SETTINGS: AppSettings = {
  language: 'en-US',
  currency: 'USD',
  baseCurrency: 'USD',
  useExchangeRate: false,
  accentColor: 'blue',
}

function applyAccent(color: AccentColor) {
  document.documentElement.setAttribute('data-accent', color)
}

interface AppSettingsState {
  settings: AppSettings
  exchangeRates: Record<string, number>
  ratesLoading: boolean
  loading: boolean
  fetchSettings: (userId: string) => Promise<void>
  saveSettings: (userId: string, settings: AppSettings) => Promise<void>
  setAccentColor: (userId: string, color: AccentColor) => Promise<void>
  fetchExchangeRates: () => Promise<void>
  convertAmount: (amount: number) => number
  formatAmount: (amount: number) => string
}

export const useAppSettingsStore = create<AppSettingsState>((set, get) => ({
  settings: DEFAULT_SETTINGS,
  exchangeRates: {},
  ratesLoading: false,
  loading: false,

  fetchSettings: async (userId) => {
    set({ loading: true })
    const { data } = await supabase
      .from('app_settings')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle()

    if (data) {
      const accentColor = (data.accent_color as AccentColor) ?? DEFAULT_SETTINGS.accentColor
      applyAccent(accentColor)
      set({
        settings: {
          language: (data.language as SupportedLanguage) ?? DEFAULT_SETTINGS.language,
          currency: (data.currency as CurrencyCode) ?? DEFAULT_SETTINGS.currency,
          baseCurrency: (data.base_currency as CurrencyCode) ?? DEFAULT_SETTINGS.baseCurrency,
          useExchangeRate: data.use_exchange_rate ?? false,
          accentColor,
        },
        loading: false,
      })
    } else {
      set({ settings: DEFAULT_SETTINGS, loading: false })
    }
  },

  saveSettings: async (userId, settings) => {
    const { error } = await supabase
      .from('app_settings')
      .upsert(
        {
          user_id: userId,
          language: settings.language,
          currency: settings.currency,
          base_currency: settings.baseCurrency,
          use_exchange_rate: settings.useExchangeRate,
          accent_color: settings.accentColor,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' }
      )
    if (error) throw new Error(error.message)
    set({ settings })
  },

  setAccentColor: async (userId, color) => {
    applyAccent(color)
    set((s) => ({ settings: { ...s.settings, accentColor: color } }))
    await supabase
      .from('app_settings')
      .upsert(
        { user_id: userId, accent_color: color, updated_at: new Date().toISOString() },
        { onConflict: 'user_id' }
      )
  },

  fetchExchangeRates: async () => {
    const { settings } = get()
    if (!settings.useExchangeRate || settings.baseCurrency === settings.currency) return

    set({ ratesLoading: true })
    try {
      const res = await fetch(`https://open.er-api.com/v6/latest/${settings.baseCurrency}`)
      const json = await res.json()
      if (json.result === 'success') {
        set({ exchangeRates: json.rates as Record<string, number> })
      }
    } catch {
      // silently fail — keep existing rates or show unconverted
    } finally {
      set({ ratesLoading: false })
    }
  },

  convertAmount: (amount) => {
    const { settings, exchangeRates } = get()
    if (!settings.useExchangeRate || settings.baseCurrency === settings.currency) return amount
    const rate = exchangeRates[settings.currency]
    if (!rate) return amount
    return amount * rate
  },

  formatAmount: (amount) => {
    const { settings, convertAmount } = get()
    const converted = convertAmount(amount)
    const { locale, decimals } = CURRENCY_MAP[settings.currency]
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: settings.currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(converted)
  },
}))
