import en from './en'
import ko from './ko'
import ja from './ja'
import zh from './zh'
import es from './es'
import { useAppSettingsStore } from '@/store/appSettingsStore'

export type SupportedLanguage = 'en-US' | 'ko-KR' | 'ja-JP' | 'zh-CN' | 'es-ES'
export type TranslationKey = keyof typeof en

type TranslationMap = Record<TranslationKey, string>
const TRANSLATIONS: Record<SupportedLanguage, TranslationMap> = {
  'en-US': en as TranslationMap,
  'ko-KR': ko as TranslationMap,
  'ja-JP': ja as TranslationMap,
  'zh-CN': zh as TranslationMap,
  'es-ES': es as TranslationMap,
}

export const LANGUAGE_OPTIONS: { value: SupportedLanguage; label: string }[] = [
  { value: 'en-US', label: 'English' },
  { value: 'ko-KR', label: '한국어' },
  { value: 'ja-JP', label: '日本語' },
  { value: 'zh-CN', label: '中文' },
  { value: 'es-ES', label: 'Español' },
]

export function useLocale(): string {
  return useAppSettingsStore((s) => s.settings.language)
}

export function useT() {
  const language = useAppSettingsStore((s) => s.settings.language)
  const map = TRANSLATIONS[language] ?? en

  return function t(key: TranslationKey, ...args: string[]): string {
    let str: string = map[key] ?? en[key] ?? key
    args.forEach((arg, i) => { str = str.replace(`{${i}}`, arg) })
    return str
  }
}
