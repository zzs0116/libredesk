import { beforeEach, expect, it, vi } from 'vitest'
import { ref } from 'vue'
import { useRelativeTime } from './useRelativeTime.js'

const locale = ref('zh-CN')
const now = ref(new Date('2026-12-02T10:03:00Z'))

vi.mock('vue-i18n', () => ({ useI18n: () => ({ locale }) }))
vi.mock('@vueuse/core', () => ({ useNow: () => now }))

beforeEach(() => {
  locale.value = 'zh-CN'
  now.value = new Date('2026-12-02T10:03:00Z')
})

it('uses the current widget language and clock', () => {
  const format = useRelativeTime()
  const timestamp = '2026-12-02T10:00:00Z'
  expect(format(timestamp)).toBe('3分钟前')
  locale.value = 'en-US'
  expect(format(timestamp)).toBe('3 minutes ago')
  now.value = new Date('2026-12-02T10:04:00Z')
  expect(format(timestamp)).toBe('4 minutes ago')
})

it('handles new messages between clock ticks and absent timestamps', () => {
  const format = useRelativeTime()
  expect(format('2026-12-02T10:03:10Z')).toBe('现在')
  expect(format(null)).toBe('')
  expect(format('invalid')).toBe('')
})
