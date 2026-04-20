import { useState, useEffect, useCallback } from 'react'
import { RefreshCw, ExternalLink, Newspaper } from 'lucide-react'
import { useT } from '@/lib/translations/index'

interface Article {
  title: string
  description: string | null
  url: string
  urlToImage: string | null
  source: { name: string }
  publishedAt: string
}

type NewsCategory = 'general' | 'business' | 'technology' | 'sports' | 'entertainment' | 'health'

const API_KEY = import.meta.env.VITE_NEWSAPI_KEY as string | undefined

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function NewsPage() {
  const t = useT()
  const [category, setCategory] = useState<NewsCategory>('general')
  const [articles, setArticles] = useState<Article[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const categories: { key: NewsCategory; label: string }[] = [
    { key: 'general',       label: t('news_cat_general') },
    { key: 'business',      label: t('news_cat_business') },
    { key: 'technology',    label: t('news_cat_technology') },
    { key: 'sports',        label: t('news_cat_sports') },
    { key: 'entertainment', label: t('news_cat_entertainment') },
    { key: 'health',        label: t('news_cat_health') },
  ]

  const fetchNews = useCallback(async () => {
    if (!API_KEY) {
      setError('no_key')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(
        `https://newsapi.org/v2/top-headlines?country=us&category=${category}&pageSize=20&apiKey=${API_KEY}`
      )
      if (!res.ok) throw new Error('fetch error')
      const json = await res.json()
      setArticles((json.articles as Article[]).filter((a) => a.title !== '[Removed]'))
    } catch {
      setError('fetch_error')
    } finally {
      setLoading(false)
    }
  }, [category])

  useEffect(() => {
    fetchNews()
  }, [fetchNews])

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Newspaper size={22} className="text-accent-600" />
          <h1 className="text-2xl font-bold text-slate-900">{t('news_title')}</h1>
        </div>
        <button
          onClick={fetchNews}
          disabled={loading}
          className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors disabled:opacity-50"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
        {categories.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setCategory(key)}
            className={`flex-none px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              category === key
                ? 'bg-accent-600 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      {error === 'no_key' && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-700">
          {t('news_no_key')}
          <p className="text-xs mt-1 text-amber-500">Add VITE_NEWSAPI_KEY to your .env file</p>
        </div>
      )}

      {error === 'fetch_error' && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-600">
          {t('news_error')}
        </div>
      )}

      {loading && (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-3/4 mb-2" />
              <div className="h-3 bg-slate-100 rounded w-full mb-1" />
              <div className="h-3 bg-slate-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      )}

      {!loading && !error && articles.length === 0 && (
        <p className="text-center text-slate-400 py-12 text-sm">{t('news_error')}</p>
      )}

      {!loading && !error && articles.length > 0 && (
        <div className="space-y-3">
          {articles.map((article, i) => (
            <a
              key={i}
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
            >
              <div className="flex gap-3 p-4">
                {article.urlToImage && (
                  <img
                    src={article.urlToImage}
                    alt=""
                    className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
                  />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-800 line-clamp-2 leading-snug">
                      {article.title}
                    </p>
                    <ExternalLink size={14} className="text-slate-400 flex-shrink-0 mt-0.5" />
                  </div>
                  {article.description && (
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{article.description}</p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <span className="text-xs font-medium text-accent-600">{article.source.name}</span>
                    <span className="text-xs text-slate-400">{timeAgo(article.publishedAt)}</span>
                  </div>
                </div>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}
