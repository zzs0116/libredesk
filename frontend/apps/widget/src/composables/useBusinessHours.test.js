import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { useBusinessHours } from './useBusinessHours.js'

const locale = ref('zh-CN')
const translations = {
  'zh-CN': {
    'globals.messages.backTodayAt': ({ time }) => `今天 ${time} 恢复`,
    'globals.messages.backTomorrowAt': ({ time }) => `明天 ${time} 恢复`,
    'globals.messages.backOnDayAt': ({ day, time }) => `${day} ${time}`
  },
  'en-US': {
    'globals.messages.backTodayAt': ({ time }) => `today at ${time}`,
    'globals.messages.backTomorrowAt': ({ time }) => `tomorrow at ${time}`,
    'globals.messages.backOnDayAt': ({ day, time }) => `${day} at ${time}`
  }
}

vi.mock('vue-i18n', () => ({
  useI18n: () => ({
    locale,
    t: (key, params = {}) => {
      const fn = translations[locale.value]?.[key]
      return fn ? fn(params) : key
    }
  })
}))

beforeEach(() => {
  vi.useFakeTimers()
  vi.setSystemTime(new Date('2026-12-03T10:00:00'))
  locale.value = 'zh-CN'
})

afterEach(() => {
  vi.useRealTimers()
})

describe('useBusinessHours localization', () => {
  it('formats weekday and time in Chinese for zh-CN locale', () => {
    const { formatNextWorkingTime } = useBusinessHours()
    const mondayMorning = new Date('2026-12-07T09:00:00')
    expect(formatNextWorkingTime(mondayMorning)).toBe('周一 09:00')
  })

  it('formats today and tomorrow in Chinese for zh-CN locale', () => {
    const { formatNextWorkingTime } = useBusinessHours()
    expect(formatNextWorkingTime(new Date('2026-12-03T14:30:00'))).toBe('今天 14:30 恢复')
    expect(formatNextWorkingTime(new Date('2026-12-04T09:00:00'))).toBe('明天 09:00 恢复')
  })

  it('preserves English EEEE and h:mm a format for en-US locale', () => {
    locale.value = 'en-US'
    const { formatNextWorkingTime } = useBusinessHours()
    const mondayMorning = new Date('2026-12-07T09:00:00')
    expect(formatNextWorkingTime(mondayMorning)).toBe('Monday at 9:00 AM')
  })
})
