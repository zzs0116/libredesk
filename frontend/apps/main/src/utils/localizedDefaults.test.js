import { describe, expect, it } from 'vitest'
import { localizePriority, localizeStatus, withLocalizedLabels } from './localizedDefaults.js'

const zhDict = {
  'globals.terms.open': '打开',
  'globals.terms.snoozed': '稍后处理',
  'globals.terms.resolved': '已解决',
  'globals.terms.closed': '已关闭',
  'globals.terms.low': '低',
  'globals.terms.medium': '中',
  'globals.terms.high': '高'
}

const t = (key) => zhDict[key] || key

describe('localizedDefaults', () => {
  it('maps built-in conversation statuses and preserves custom statuses', () => {
    expect(localizeStatus('Open', t)).toBe('打开')
    expect(localizeStatus('Snoozed', t)).toBe('稍后处理')
    expect(localizeStatus('Resolved', t)).toBe('已解决')
    expect(localizeStatus('Closed', t)).toBe('已关闭')
    expect(localizeStatus('snoozed', t)).toBe('稍后处理')
    expect(localizeStatus('Pending Review', t)).toBe('Pending Review')
    expect(localizeStatus('', t)).toBe('')
  })

  it('maps built-in priorities and preserves custom priorities', () => {
    expect(localizePriority('Low', t)).toBe('低')
    expect(localizePriority('Medium', t)).toBe('中')
    expect(localizePriority('High', t)).toBe('高')
    expect(localizePriority('high', t)).toBe('高')
    expect(localizePriority('Urgent', t)).toBe('Urgent')
  })

  it('adds displayLabel without mutating original label or value for API calls', () => {
    const options = [
      { label: 'Open', value: '1' },
      { label: 'Snoozed', value: '2' },
      { label: 'Custom VIP', value: '99' }
    ]
    expect(withLocalizedLabels(options, localizeStatus, t)).toEqual([
      { label: 'Open', value: '1', displayLabel: '打开' },
      { label: 'Snoozed', value: '2', displayLabel: '稍后处理' },
      { label: 'Custom VIP', value: '99', displayLabel: 'Custom VIP' }
    ])
  })
})
