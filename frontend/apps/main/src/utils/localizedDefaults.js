const DEFAULT_STATUS_I18N_KEYS = {
  open: 'globals.terms.open',
  snoozed: 'globals.terms.snoozed',
  resolved: 'globals.terms.resolved',
  closed: 'globals.terms.closed'
}

const DEFAULT_PRIORITY_I18N_KEYS = {
  low: 'globals.terms.low',
  medium: 'globals.terms.medium',
  high: 'globals.terms.high'
}

/**
 * 将系统内置会话状态映射为当前语言展示文案，自定义状态原样返回。
 * 仅用于 UI 展示，禁止将返回值用于 API 请求参数或状态名比对。
 * @param {string} name
 * @param {(key: string) => string} t
 * @returns {string}
 */
export function localizeStatus(name, t) {
  if (!name) return ''
  const key = DEFAULT_STATUS_I18N_KEYS[String(name).trim().toLowerCase()]
  if (!key || typeof t !== 'function') return name
  return t(key)
}

/**
 * 将系统内置会话优先级映射为当前语言展示文案，自定义优先级原样返回。
 * 仅用于 UI 展示，禁止将返回值用于 API 请求参数或优先级名比对。
 * @param {string} name
 * @param {(key: string) => string} t
 * @returns {string}
 */
export function localizePriority(name, t) {
  if (!name) return ''
  const key = DEFAULT_PRIORITY_I18N_KEYS[String(name).trim().toLowerCase()]
  if (!key || typeof t !== 'function') return name
  return t(key)
}

/**
 * 为选项列表补充用于 UI 展示的 `displayLabel` 字段，同时保留原始 `label`（英文 name）与 `value`。
 * @param {Array<{ label: string, value: any }>} options
 * @param {(name: string, t: Function) => string} localizer
 * @param {(key: string) => string} t
 * @returns {Array<{ label: string, displayLabel: string, value: any }>}
 */
export function withLocalizedLabels(options, localizer, t) {
  if (!Array.isArray(options)) return []
  return options.map((option) => ({
    ...option,
    displayLabel: localizer(option.label, t)
  }))
}
