import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { calculateSla } from '../utils/sla'

export function useSla (dueAt, actualAt) {
    const { locale } = useI18n()
    const sla = ref(null)
    function updateSla () {
        if (!dueAt.value) {
            sla.value = null
            return
        }
        sla.value = calculateSla(dueAt.value, actualAt.value, locale.value)
    }
    watch([dueAt, actualAt, locale], updateSla)
    onMounted(() => {
        updateSla()
        // Update the SLA every 30 seconds.
        const intervalId = setInterval(updateSla, 30000)
        onUnmounted(() => {
            clearInterval(intervalId)
        })
    })
    return sla
}
