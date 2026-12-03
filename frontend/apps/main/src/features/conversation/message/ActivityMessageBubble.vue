<template>
  <div class="text-center">
    <div class="text-muted-foreground text-sm">
      {{ message.content }}
      <Tooltip>
        <TooltipTrigger>
          <span class="text-xs ml-1">{{ shortTime }}</span>
        </TooltipTrigger>
        <TooltipContent>
          <p>
            {{ fullTime }}
          </p>
        </TooltipContent>
      </Tooltip>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { format } from 'date-fns'
import { useI18n } from 'vue-i18n'
import { Tooltip, TooltipContent, TooltipTrigger } from '@shared-ui/components/ui/tooltip'
import { getDateFnsLocale, isChineseLocale } from '@shared-ui/utils/locale.js'

const props = defineProps({
  message: Object
})

const { locale } = useI18n()

const shortTime = computed(() =>
  format(props.message.updated_at, isChineseLocale(locale.value) ? 'HH:mm' : 'h:mm a', {
    locale: getDateFnsLocale(locale.value)
  })
)

const fullTime = computed(() =>
  format(props.message.updated_at, isChineseLocale(locale.value) ? 'yyyy年M月d日 HH:mm' : 'PPP p', {
    locale: getDateFnsLocale(locale.value)
  })
)
</script>
