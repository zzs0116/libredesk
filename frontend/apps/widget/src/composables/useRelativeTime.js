import { useNow } from '@vueuse/core'
import { intlFormatDistance } from 'date-fns'
import { useI18n } from 'vue-i18n'

export function useRelativeTime() {
  const { locale } = useI18n()
  const now = useNow({ interval: 30_000 })

  return (timestamp) => {
    if (!timestamp) return ''
    const date = new Date(timestamp)
    if (Number.isNaN(date.getTime())) return ''
    const currentTime = now.value
    const elapsed = currentTime.getTime() - date.getTime()
    // Messages received after the last clock tick should still read as "now".
    return intlFormatDistance(elapsed < 60_000 ? currentTime : date, currentTime, {
      locale: locale.value
    })
  }
}
