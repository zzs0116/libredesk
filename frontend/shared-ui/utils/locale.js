import { ref } from 'vue'
import { format } from 'date-fns'
import {
  da,
  de,
  enUS,
  es,
  faIR,
  fr,
  it,
  ja,
  nl,
  pt,
  ptBR,
  zhCN,
  zhTW
} from 'date-fns/locale'

const DATE_FNS_LOCALES = {
  da,
  'da-dk': da,
  de,
  'de-de': de,
  en: enUS,
  'en-us': enUS,
  es,
  'es-es': es,
  fa: faIR,
  'fa-ir': faIR,
  fr,
  'fr-fr': fr,
  it,
  'it-it': it,
  ja,
  'ja-jp': ja,
  nl,
  'nl-nl': nl,
  pt,
  'pt-pt': pt,
  'pt-br': ptBR,
  zh: zhCN,
  'zh-cn': zhCN,
  'zh-hans': zhCN,
  'zh-tw': zhTW,
  'zh-hk': zhTW,
  'zh-hant': zhTW
}

const WEEKDAY_INDEX = {
  Monday: 0,
  Tuesday: 1,
  Wednesday: 2,
  Thursday: 3,
  Friday: 4,
  Saturday: 5,
  Sunday: 6
}

const activeLocale = ref('en-US')
let activeTranslator = null

/**
 * 设置当前活跃语言标识。
 * @param {string} lang - 语言代码（如 'zh-CN'、'en-US'）
 */
export function setActiveLocale(lang) {
  activeLocale.value = lang || 'en-US'
}

/**
 * 获取当前活跃语言标识。
 * @returns {string}
 */
export function getActiveLocale() {
  return activeLocale.value
}

/**
 * 注册全局翻译函数，供非组件 JS 工具读取当前语言文案。
 * @param {(key: string) => string} fn
 */
export function setActiveTranslator(fn) {
  activeTranslator = typeof fn === 'function' ? fn : null
}

/**
 * 使用已注册的翻译器翻译 key；未注册或缺失时回退到默认文案。
 * @param {string} key
 * @param {string} fallback
 * @returns {string}
 */
export function translateActive(key, fallback) {
  if (!activeTranslator) return fallback
  try {
    const translated = activeTranslator(key)
    return translated && translated !== key ? translated : fallback
  } catch {
    return fallback
  }
}

/**
 * 判断语言是否为中文。
 * @param {string} [lang]
 * @returns {boolean}
 */
export function isChineseLocale(lang = activeLocale.value) {
  return String(lang || '').toLowerCase().startsWith('zh')
}

/**
 * 将应用语言代码映射为 date-fns locale 对象，未知语言回退至 enUS。
 * @param {string} [lang]
 * @returns {import('date-fns').Locale}
 */
export function getDateFnsLocale(lang = activeLocale.value) {
  const normalized = String(lang || '').trim().toLowerCase()
  if (!normalized) return enUS
  if (DATE_FNS_LOCALES[normalized]) return DATE_FNS_LOCALES[normalized]
  const base = normalized.split('-')[0]
  return DATE_FNS_LOCALES[base] || enUS
}

/**
 * 获取本地化的星期名称（如 Monday -> 星期一）。
 * @param {string} dayName - 英文星期名称（Monday..Sunday）
 * @param {string} [lang]
 * @returns {string}
 */
export function formatWeekday(dayName, lang = activeLocale.value) {
  const index = WEEKDAY_INDEX[dayName]
  if (index === undefined) return dayName
  // 2024-01-01 为星期一，用作基准日期以生成对应语言的星期名称。
  const referenceDate = new Date(2024, 0, 1 + index)
  return format(referenceDate, 'EEEE', { locale: getDateFnsLocale(lang) })
}
