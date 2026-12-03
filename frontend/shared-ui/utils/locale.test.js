import { afterEach, describe, expect, it } from 'vitest'
import { enUS, ja, zhCN } from 'date-fns/locale'
import {
  formatWeekday,
  getActiveLocale,
  getDateFnsLocale,
  isChineseLocale,
  setActiveLocale
} from './locale.js'
import {
  formatDuration,
  formatFullTimestamp,
  formatMessageTimestamp,
  getRelativeTime
} from './datetime.js'
import { getEmojiPickerLocale } from './emojiPickerLocale.js'

afterEach(() => {
  setActiveLocale('en-US')
})

describe('locale utils', () => {
  it('maps language codes to date-fns locales with enUS fallback', () => {
    expect(getDateFnsLocale('zh-CN')).toBe(zhCN)
    expect(getDateFnsLocale('zh')).toBe(zhCN)
    expect(getDateFnsLocale('ja-JP')).toBe(ja)
    expect(getDateFnsLocale('en-US')).toBe(enUS)
    expect(getDateFnsLocale('unknown-XX')).toBe(enUS)
  })

  it('tracks active locale and detects Chinese locales', () => {
    expect(getActiveLocale()).toBe('en-US')
    setActiveLocale('zh-CN')
    expect(getActiveLocale()).toBe('zh-CN')
    expect(isChineseLocale()).toBe(true)
    expect(isChineseLocale('en-US')).toBe(false)
  })

  it('formats weekday names in Chinese and English', () => {
    expect(formatWeekday('Monday', 'zh-CN')).toBe('星期一')
    expect(formatWeekday('Monday', 'en-US')).toBe('Monday')
  })
})

describe('datetime localization', () => {
  const now = new Date('2026-12-03T18:40:00')
  const sampleDate = new Date('2026-12-03T18:40:00')

  it('keeps existing English relative time and duration outputs', () => {
    expect(getRelativeTime(new Date('2026-12-03T18:40:00'), now, 'en-US')).toBe('now')
    expect(getRelativeTime(new Date('2026-12-03T18:35:00'), now, 'en-US')).toBe('5m')
    expect(getRelativeTime(new Date('2026-12-03T16:40:00'), now, 'en-US')).toBe('2h')
    expect(formatDuration(45, true, 'en-US')).toBe('45s')
    expect(formatDuration(125, true, 'en-US')).toBe('2m 5s')
    expect(formatDuration(3720, false, 'en-US')).toBe('1h 2m ')
    expect(formatMessageTimestamp(sampleDate, 'en-US')).toBe('3 Dec, 06:40 PM')
    expect(formatFullTimestamp(sampleDate, 'en-US')).toBe('3 Dec 2026, 06:40 PM')
  })

  it('formats relative time, duration, and timestamps in Chinese', () => {
    expect(getRelativeTime(new Date('2026-12-03T18:40:00'), now, 'zh-CN')).toBe('刚刚')
    expect(getRelativeTime(new Date('2026-12-03T18:35:00'), now, 'zh-CN')).toBe('5分钟')
    expect(getRelativeTime(new Date('2026-12-03T16:40:00'), now, 'zh-CN')).toBe('2小时')
    expect(getRelativeTime(new Date('2026-11-30T18:40:00'), now, 'zh-CN')).toBe('3天')
    expect(getRelativeTime(new Date('2026-10-03T18:40:00'), now, 'zh-CN')).toBe('2个月')
    expect(getRelativeTime(new Date('2024-12-03T18:40:00'), now, 'zh-CN')).toBe('2年')

    expect(formatDuration(45, true, 'zh-CN')).toBe('45秒')
    expect(formatDuration(125, true, 'zh-CN')).toBe('2分 5秒')
    expect(formatDuration(120, false, 'zh-CN')).toBe('2分钟')
    expect(formatDuration(3725, true, 'zh-CN')).toBe('1小时 2分 5秒')
    expect(formatDuration(3720, false, 'zh-CN')).toBe('1小时 2分')

    expect(formatMessageTimestamp(sampleDate, 'zh-CN')).toBe('12月3日 18:40')
    expect(formatFullTimestamp(sampleDate, 'zh-CN')).toBe('2026年12月3日 18:40')
  })

  it('reads active locale when language parameter is omitted', () => {
    setActiveLocale('zh-CN')
    expect(formatMessageTimestamp(sampleDate)).toBe('12月3日 18:40')
    expect(formatFullTimestamp(sampleDate)).toBe('2026年12月3日 18:40')
  })
})

describe('emojiPickerLocale', () => {
  it('returns Chinese staticTexts and groupNames for Chinese locales', () => {
    const config = getEmojiPickerLocale('zh-CN')
    expect(config.staticTexts.placeholder).toBe('搜索表情')
    expect(config.groupNames.recent).toBe('最近使用')
    expect(config.groupNames.smileys_people).toBe('笑脸与人物')
  })

  it('returns empty objects for non-Chinese locales to preserve defaults', () => {
    expect(getEmojiPickerLocale('en-US')).toEqual({ staticTexts: {}, groupNames: {} })
  })
})
