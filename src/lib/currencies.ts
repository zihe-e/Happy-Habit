export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'KRW' | 'CNY' | 'AUD' | 'CAD' | 'CHF' | 'INR' | 'SGD' | 'HKD'

export interface CurrencyOption {
  code: CurrencyCode
  symbol: string
  locale: string
  name: string
  decimals: number
}

export const CURRENCIES: CurrencyOption[] = [
  { code: 'USD', symbol: '$',   locale: 'en-US', name: 'US Dollar',          decimals: 2 },
  { code: 'EUR', symbol: '€',   locale: 'de-DE', name: 'Euro',               decimals: 2 },
  { code: 'GBP', symbol: '£',   locale: 'en-GB', name: 'British Pound',      decimals: 2 },
  { code: 'JPY', symbol: '¥',   locale: 'ja-JP', name: 'Japanese Yen',       decimals: 0 },
  { code: 'KRW', symbol: '₩',   locale: 'ko-KR', name: 'Korean Won',         decimals: 0 },
  { code: 'CNY', symbol: '¥',   locale: 'zh-CN', name: 'Chinese Yuan',       decimals: 2 },
  { code: 'AUD', symbol: 'A$',  locale: 'en-AU', name: 'Australian Dollar',  decimals: 2 },
  { code: 'CAD', symbol: 'C$',  locale: 'en-CA', name: 'Canadian Dollar',    decimals: 2 },
  { code: 'CHF', symbol: 'Fr',  locale: 'de-CH', name: 'Swiss Franc',        decimals: 2 },
  { code: 'INR', symbol: '₹',   locale: 'hi-IN', name: 'Indian Rupee',       decimals: 2 },
  { code: 'SGD', symbol: 'S$',  locale: 'en-SG', name: 'Singapore Dollar',   decimals: 2 },
  { code: 'HKD', symbol: 'HK$', locale: 'zh-HK', name: 'Hong Kong Dollar',   decimals: 2 },
]

export const CURRENCY_MAP = Object.fromEntries(
  CURRENCIES.map((c) => [c.code, c])
) as Record<CurrencyCode, CurrencyOption>

export function formatCurrency(
  amount: number,
  currencyCode: CurrencyCode,
  locale: string
): string {
  const { decimals } = CURRENCY_MAP[currencyCode]
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: currencyCode,
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(amount)
}
