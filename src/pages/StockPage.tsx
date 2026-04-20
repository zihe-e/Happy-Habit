import { useState, useEffect, useCallback, useRef } from 'react'
import { TrendingUp, TrendingDown, Plus, X, RefreshCw, AlertCircle } from 'lucide-react'
import { useT } from '@/lib/translations/index'

interface StockQuote {
  symbol: string
  price: string
  change: string
  changePercent: string
  previousClose: string
  lastUpdated: number
}

const API_KEY = import.meta.env.VITE_ALPHAVANTAGE_KEY as string | undefined
const CACHE_TTL_MS = 5 * 60 * 1000 // 5 minutes
const WATCHLIST_KEY = 'happy_habit_watchlist'
const DEFAULT_SYMBOLS = ['AAPL', 'GOOGL', 'MSFT', 'TSLA', 'AMZN']

function loadWatchlist(): string[] {
  try {
    const saved = localStorage.getItem(WATCHLIST_KEY)
    return saved ? (JSON.parse(saved) as string[]) : DEFAULT_SYMBOLS
  } catch {
    return DEFAULT_SYMBOLS
  }
}

function saveWatchlist(symbols: string[]) {
  localStorage.setItem(WATCHLIST_KEY, JSON.stringify(symbols))
}

export default function StockPage() {
  const t = useT()
  const [symbols, setSymbols] = useState<string[]>(loadWatchlist)
  const [quotes, setQuotes] = useState<Record<string, StockQuote>>({})
  const [loadingSymbols, setLoadingSymbols] = useState<Set<string>>(new Set())
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [input, setInput] = useState('')
  const cache = useRef<Record<string, StockQuote>>({})

  const fetchQuote = useCallback(async (symbol: string) => {
    if (!API_KEY) return

    const cached = cache.current[symbol]
    if (cached && Date.now() - cached.lastUpdated < CACHE_TTL_MS) {
      setQuotes((q) => ({ ...q, [symbol]: cached }))
      return
    }

    setLoadingSymbols((s) => new Set(s).add(symbol))
    setErrors((e) => { const n = { ...e }; delete n[symbol]; return n })

    try {
      const res = await fetch(
        `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=${symbol}&apikey=${API_KEY}`
      )
      const json = await res.json()
      const q = json['Global Quote']
      if (!q || !q['05. price']) {
        setErrors((e) => ({ ...e, [symbol]: 'not_found' }))
        return
      }
      const quote: StockQuote = {
        symbol,
        price: parseFloat(q['05. price']).toFixed(2),
        change: parseFloat(q['09. change']).toFixed(2),
        changePercent: q['10. change percent'].replace('%', ''),
        previousClose: parseFloat(q['08. previous close']).toFixed(2),
        lastUpdated: Date.now(),
      }
      cache.current[symbol] = quote
      setQuotes((prev) => ({ ...prev, [symbol]: quote }))
    } catch {
      setErrors((e) => ({ ...e, [symbol]: 'fetch_error' }))
    } finally {
      setLoadingSymbols((s) => { const n = new Set(s); n.delete(symbol); return n })
    }
  }, [])

  useEffect(() => {
    if (!API_KEY) return
    symbols.forEach((s) => fetchQuote(s))
  }, [symbols, fetchQuote])

  const addSymbol = () => {
    const sym = input.trim().toUpperCase()
    if (!sym || symbols.includes(sym)) { setInput(''); return }
    const updated = [...symbols, sym]
    setSymbols(updated)
    saveWatchlist(updated)
    setInput('')
  }

  const removeSymbol = (sym: string) => {
    const updated = symbols.filter((s) => s !== sym)
    setSymbols(updated)
    saveWatchlist(updated)
    setQuotes((q) => { const n = { ...q }; delete n[sym]; return n })
  }

  const isPositive = (change: string) => parseFloat(change) >= 0

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <TrendingUp size={22} className="text-accent-600" />
        <h1 className="text-2xl font-bold text-slate-900">{t('stock_title')}</h1>
      </div>

      {!API_KEY && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700">
          {t('stock_no_key')}
          <p className="text-xs mt-1 text-amber-500">Add VITE_ALPHAVANTAGE_KEY to your .env file</p>
        </div>
      )}

      {API_KEY && (
        <div className="flex items-center gap-1.5 text-xs text-slate-400">
          <AlertCircle size={12} />
          {t('stock_rate_limit')}
        </div>
      )}

      {/* Add stock */}
      <div className="flex gap-2">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value.toUpperCase())}
          onKeyDown={(e) => e.key === 'Enter' && addSymbol()}
          placeholder={t('stock_add_placeholder')}
          className="flex-1 px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-400 bg-white"
          maxLength={10}
        />
        <button
          onClick={addSymbol}
          disabled={!input.trim()}
          className="px-4 py-2 bg-accent-600 text-white text-sm font-medium rounded-lg hover:bg-accent-700 disabled:opacity-50 transition-colors"
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Stock list */}
      {symbols.length === 0 && (
        <p className="text-center text-slate-400 py-12 text-sm">{t('stock_watchlist_empty')}</p>
      )}

      <div className="space-y-3">
        {symbols.map((symbol) => {
          const quote = quotes[symbol]
          const isLoading = loadingSymbols.has(symbol)
          const err = errors[symbol]
          const positive = quote ? isPositive(quote.change) : false

          return (
            <div key={symbol} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-800">{symbol}</span>
                    {isLoading && (
                      <RefreshCw size={13} className="animate-spin text-slate-400" />
                    )}
                  </div>
                  {err && (
                    <p className="text-xs text-red-400 mt-1">{t('stock_error')}</p>
                  )}
                  {!isLoading && quote && (
                    <div className="flex items-center gap-3 mt-1 flex-wrap">
                      <span className="text-xl font-semibold text-slate-900">${quote.price}</span>
                      <div className={`flex items-center gap-1 text-sm font-medium ${positive ? 'text-green-600' : 'text-red-500'}`}>
                        {positive ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        <span>{positive ? '+' : ''}{quote.change}</span>
                        <span>({positive ? '+' : ''}{parseFloat(quote.changePercent).toFixed(2)}%)</span>
                      </div>
                    </div>
                  )}
                  {!isLoading && quote && (
                    <p className="text-xs text-slate-400 mt-1">
                      {t('stock_last_updated')}: {new Date(quote.lastUpdated).toLocaleTimeString()}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {!isLoading && (
                    <button
                      onClick={() => fetchQuote(symbol)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                      <RefreshCw size={14} />
                    </button>
                  )}
                  <button
                    onClick={() => removeSymbol(symbol)}
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
