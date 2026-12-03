<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { format, isValid } from 'date-fns'
import { getDateFnsLocale, isChineseLocale } from '@shared-ui/utils/locale.js'

const props = defineProps({
  value: { type: [String, Number, Date], default: null }
})

const { locale } = useI18n()

const date = computed(() => {
  if (props.value === null || props.value === '') return null
  const parsed = new Date(props.value)
  return isValid(parsed) ? parsed : null
})
const fullTimestamp = computed(() => {
  if (!date.value) return ''
  return format(
    date.value,
    isChineseLocale(locale.value) ? 'yyyy年M月d日 HH:mm:ss OOOO' : 'd MMM yyyy, h:mm:ss a OOOO',
    { locale: getDateFnsLocale(locale.value) }
  )
})
const displayTimestamp = computed(() => {
  if (!date.value) return ''
  return format(
    date.value,
    isChineseLocale(locale.value) ? 'yyyy年M月d日 HH:mm' : 'd MMM yyyy, h:mm a',
    { locale: getDateFnsLocale(locale.value) }
  )
})
</script>

<template>
  <time
    v-if="date"
    :datetime="date.toISOString()"
    :title="fullTimestamp"
    :aria-label="fullTimestamp"
    class="whitespace-nowrap"
  >{{ displayTimestamp }}</time>
</template>
