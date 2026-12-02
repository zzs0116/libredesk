import { describe, expect, it } from 'vitest'
import { lastMessagePreview, messageAuthorName } from './messagePreview.js'

const t = (key) => key

describe('widget message labels', () => {
  it('localizes only the marked system sender', () => {
    const message = { author: { type: 'agent', first_name: 'System', last_name: 'Lee' } }
    expect(messageAuthorName(message, t, { fullName: true })).toBe('System Lee')
    expect(messageAuthorName({ ...message, is_system: true }, t)).toBe('widget.systemSender')
  })

  it('uses the rating translation for both stored and live previews', () => {
    const content = 'Please rate your experience with us'
    const key = 'globals.messages.pleaseRateConversation'
    expect(lastMessagePreview({ content, is_csat: true }, t)).toBe(key)
    expect(lastMessagePreview({ content, meta: { is_csat: true } }, t)).toBe(key)
    expect(lastMessagePreview({ content }, t)).toBe(content)
  })
})
