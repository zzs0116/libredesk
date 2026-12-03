import {
  format,
  differenceInMinutes,
  differenceInHours,
  differenceInDays,
  differenceInMonths,
  differenceInYears
} from 'date-fns'
import { getActiveLocale, getDateFnsLocale, isChineseLocale } from './locale.js'

/**
 * 格式化相对时间（简短格式，用于会话列表与通知等位置）。
 * 中文环境下输出「刚刚」「5分钟」「2小时」「3天」「1个月」「2年」，英文及其他语言保持紧凑英文格式。
 * @param {string|number|Date} timestamp
 * @param {Date} [now]
 * @param {string} [lang]
 * @returns {string}
 */
export function getRelativeTime (timestamp, now = new Date(), lang = getActiveLocale()) {
  try {
    const mins = differenceInMinutes(now, timestamp)
    const hours = differenceInHours(now, timestamp)
    const days = differenceInDays(now, timestamp)
    const months = differenceInMonths(now, timestamp)
    const years = differenceInYears(now, timestamp)

    if (isChineseLocale(lang)) {
      if (mins === 0) return '刚刚'
      if (mins < 60) return `${mins}分钟`
      if (hours < 24) return `${hours}小时`
      if (days < 31) return `${days}天`
      if (months < 12) return `${months}个月`
      return `${years}年`
    }

    if (mins === 0) return 'now'
    if (mins < 60) return `${mins}m`
    if (hours < 24) return `${hours}h`
    if (days < 31) return `${days}d`
    if (months < 12) return `${months}mo`
    return `${years}y`
  } catch (error) {
    console.error('Error parsing time', error, 'timestamp', timestamp)
    return ''
  }
}

/**
 * 格式化耗时（秒数转换为易读时长）。
 * @param {number} seconds
 * @param {boolean} [showSeconds=true]
 * @param {string} [lang]
 * @returns {string}
 */
export const formatDuration = (seconds, showSeconds = true, lang = getActiveLocale()) => {
  const totalSeconds = Math.floor(seconds)
  if (isChineseLocale(lang)) {
    if (totalSeconds < 60) return `${totalSeconds}秒`
    if (totalSeconds < 3600) {
      const mins = Math.floor(totalSeconds / 60)
      const secs = totalSeconds % 60
      return showSeconds ? `${mins}分 ${secs}秒` : `${mins}分钟`
    }
    const hours = Math.floor(totalSeconds / 3600)
    const mins = Math.floor((totalSeconds % 3600) / 60)
    const secs = totalSeconds % 60
    return showSeconds ? `${hours}小时 ${mins}分 ${secs}秒` : `${hours}小时 ${mins}分`
  }

  if (totalSeconds < 60) return `${totalSeconds}s`
  if (totalSeconds < 3600) return `${Math.floor(totalSeconds / 60)}m ${totalSeconds % 60}s`
  const hours = Math.floor(totalSeconds / 3600)
  const mins = Math.floor((totalSeconds % 3600) / 60)
  const secs = totalSeconds % 60
  return `${hours}h ${mins}m ${showSeconds ? `${secs}s` : ''}`
}

/**
 * 格式化消息时间戳。
 * 中文下输出如「12月3日 18:40」，英文保持「3 Dec, 06:40 PM」。
 * @param {string|number|Date} time
 * @param {string} [lang]
 * @returns {string}
 */
export const formatMessageTimestamp = (time, lang = getActiveLocale()) => {
  const locale = getDateFnsLocale(lang)
  if (isChineseLocale(lang)) {
    return format(time, 'M月d日 HH:mm', { locale })
  }
  return format(time, 'd MMM, hh:mm a', { locale })
}

/**
 * 格式化完整时间戳。
 * 中文下输出如「2026年12月3日 18:40」，英文保持「3 Dec 2026, 06:40 PM」。
 * @param {string|number|Date} time
 * @param {string} [lang]
 * @returns {string}
 */
export const formatFullTimestamp = (time, lang = getActiveLocale()) => {
  const locale = getDateFnsLocale(lang)
  if (isChineseLocale(lang)) {
    return format(time, 'yyyy年M月d日 HH:mm', { locale })
  }
  return format(time, 'd MMM yyyy, hh:mm a', { locale })
}
