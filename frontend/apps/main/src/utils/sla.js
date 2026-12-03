import { differenceInMinutes } from 'date-fns'
import { getRelativeTime } from '@shared-ui/utils/datetime'
import { getActiveLocale, isChineseLocale } from '@shared-ui/utils/locale'

function formatShortMinutes (minutes, lang) {
    if (isChineseLocale(lang)) {
        return minutes < 60 ? `${minutes}分钟` : `${Math.floor(minutes / 60)}小时`
    }
    return minutes < 60 ? `${minutes}m` : `${Math.floor(minutes / 60)}h`
}

/**
 * Calculates the SLA (Service Level Agreement) status based on the due date.
 *
 * @param {string} dueAt - The due date and time in ISO format.
 * @param {string} actualAt - The actual date and time in ISO format.
 * @param {string} [lang] - Active locale code.
 * @returns {Object} An object containing the SLA status and the remaining or overdue time.
 * @returns {string} return.status - The SLA status, either 'remaining' or 'overdue'.
 * @returns {string} return.value - The remaining or overdue time in minutes, hours, or days.
 */
export function calculateSla (dueAt, actualAt, lang = getActiveLocale()) {
    const compareTime = actualAt ? new Date(actualAt) : new Date()
    const dueTime = new Date(dueAt)
    // Difference in minutes will be negative if overdue, positive if remaining.
    const diffInMinutes = differenceInMinutes(dueTime, compareTime)

    // No actual at and diffInMinutes is positive; there is still time remaining.
    if (!actualAt && diffInMinutes >= 0) {
        if (diffInMinutes >= 2880) {
            return {
                status: 'remaining',
                value: getRelativeTime(compareTime, dueTime, lang)
            }
        }
        return {
            status: 'remaining',
            value: formatShortMinutes(diffInMinutes, lang)
        }
    }

    let status = 'hit'
    if (diffInMinutes < 0) {
        status = 'overdue'
    }

    const overdueMins = Math.abs(diffInMinutes)
    if (overdueMins >= 2880) {
        return {
            status,
            value: diffInMinutes < 0 ? getRelativeTime(dueTime, compareTime, lang) : getRelativeTime(compareTime, dueTime, lang)
        }
    }
    return {
        status,
        value: formatShortMinutes(overdueMins, lang)
    }
}
