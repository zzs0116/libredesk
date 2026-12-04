// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

const source = readFileSync(resolve(import.meta.dirname, '../../../../static/widget.js'), 'utf8')
let widget

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', 'performance'] })
  window.history.replaceState({}, '', '/pricing')
  delete window.__libredeskWidgetLoaded
  window.eval(source)
  vi.spyOn(window.Libredesk.prototype, 'init').mockImplementation(() => {})
  widget = new window.Libredesk({ baseURL: window.location.origin, inboxID: 'test' })
  vi.spyOn(widget, 'renderPreviews').mockImplementation(() => { widget.previewHost = {} })
  vi.spyOn(widget, 'postToIframe').mockImplementation(() => {})
  Object.defineProperty(document, 'hidden', { configurable: true, value: false })
})

afterEach(() => {
  widget.stopPageTracking()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('campaign navigation', () => {
  const deliver = (url, pageGeneration = widget.campaignPageGeneration) => {
    const contentWindow = {}
    widget.iframe = { contentWindow }
    widget.handleMessage({
      source: contentWindow,
      origin: window.location.origin,
      data: { type: 'SHOW_CAMPAIGN', delivery: { id: 'pricing-message' }, url, pageGeneration }
    })
  }

  test('drops a delayed response after navigation before the next timer tick', () => {
    const requestedURL = window.location.href
    window.history.pushState({}, '', '/checkout')

    deliver(requestedURL)

    expect(widget.campaignData).toBeNull()
    expect(widget.renderPreviews).not.toHaveBeenCalled()
    expect(widget.postToIframe).toHaveBeenCalledWith({ type: 'CAMPAIGN_EVENT', event: 'dropped', id: 'pricing-message' })
  })

  test('shows responses for the current page', () => {
    deliver(window.location.href)

    expect(widget.campaignData).toEqual({ id: 'pricing-message' })
    expect(widget.postToIframe).toHaveBeenCalledWith({ type: 'CAMPAIGN_EVENT', event: 'displayed', id: 'pricing-message' })
  })

  test.each(['pushState', 'replaceState'])('rejects earlier visits after returning to the same URL with %s', method => {
    widget.startPageTracking()
    const requestedURL = window.location.href
    const requestedGeneration = widget.campaignPageGeneration
    for (let visit = 0; visit < 2; visit++) {
      window.history[method]({}, '', '/checkout')
      window.history[method]({}, '', '/pricing')
    }
    widget.renderPreviews.mockClear()

    deliver(requestedURL, requestedGeneration)

    expect(widget.campaignData).toBeNull()
    expect(widget.renderPreviews).not.toHaveBeenCalled()
    expect(widget.postToIframe).toHaveBeenCalledWith({ type: 'CAMPAIGN_EVENT', event: 'dropped', id: 'pricing-message' })

    deliver(window.location.href)

    expect(widget.campaignData).toEqual({ id: 'pricing-message' })
    expect(widget.postToIframe).toHaveBeenCalledWith({ type: 'CAMPAIGN_EVENT', event: 'displayed', id: 'pricing-message' })
  })

  test.each([false, true])('preserves an immediate event with page tracking enabled: %s', pageTracking => {
    if (pageTracking) widget.startPageTracking()
    widget.campaignDelay = 3
    widget.startCampaignTracking()
    widget.trackEvent('old-page')
    vi.advanceTimersByTime(60000)
    widget.postToIframe.mockClear()

    window.history.pushState({}, '', '/checkout')
    widget.trackEvent('checkout-viewed')
    vi.advanceTimersByTime(3000)

    expect(widget.postToIframe).toHaveBeenCalledWith({ type: 'CAMPAIGN_CONTEXT', pageGeneration: widget.campaignPageGeneration, context: {
      url: window.location.href, mobile: widget.isMobile, active_seconds: 3, event: 'checkout-viewed'
    } })
  })

  test('clears old page events and visible messages on navigation', () => {
    widget.startPageTracking()
    widget.startCampaignTracking()
    widget.trackEvent('pricing-viewed')
    widget.campaignData = { id: 'pricing-message' }

    window.history.pushState({}, '', '/checkout')
    vi.advanceTimersByTime(2000)

    expect(widget.campaignData).toBeNull()
    expect(widget.postToIframe).toHaveBeenCalledWith({ type: 'CAMPAIGN_CONTEXT', pageGeneration: widget.campaignPageGeneration, context: {
      url: window.location.href, mobile: widget.isMobile, active_seconds: 2, event: ''
    } })
  })
})

describe('opening proactive messages', () => {
  beforeEach(() => {
    widget.renderPreviews.mockRestore()
    widget.widgetSettings = { launcher: { position: 'right', spacing: { side: 20, bottom: 20 } } }
    widget.createElements()
    widget.setupEventListeners()
    widget.widgetLoaded = true
    widget.previewData = {
      identity: 'visitor',
      previews: [],
      theme: { background: 'Canvas', foreground: 'CanvasText' },
      labels: { open: 'Open', dismiss: 'Dismiss' }
    }
    widget.campaignData = {
      id: 'pricing-message',
      snapshot: { sender: 'Support', message: 'Need help choosing a plan?' }
    }
    widget.renderPreviews()
  })

  afterEach(() => {
    window.removeEventListener('message', widget._boundHandleMessage)
    widget.clearPreviews()
    widget.iframe.remove()
    widget.widgetButtonWrapper.remove()
  })

  test.each(['launcher', 'bubble'])('opens the visible message through the %s once', entry => {
    const button = entry === 'launcher' ? widget.toggleButton : widget.previewHost.shadowRoot.querySelector('.open')

    button.click()

    expect(widget.postToIframe.mock.calls.map(([message]) => message)).toEqual([
      { type: 'CAMPAIGN_EVENT', event: 'opened', id: 'pricing-message' },
      { type: 'WIDGET_OPENED' }
    ])
    expect(widget.campaignData).toBeNull()
    expect(widget.previewHost).toBeNull()
    expect(widget.iframe.style.display).toBe('block')
    expect(widget.toggleButton.getAttribute('aria-expanded')).toBe('true')

    widget.showChat()
    widget.hideChat()
    widget.toggleButton.click()

    expect(widget.postToIframe.mock.calls.filter(([message]) => message.event === 'opened')).toHaveLength(1)
  })

  test('keeps normal navigation after the message is dismissed', () => {
    widget.previewHost.shadowRoot.querySelector('.close').click()
    widget.postToIframe.mockClear()

    widget.toggleButton.click()

    expect(widget.postToIframe).toHaveBeenCalledExactlyOnceWith({ type: 'WIDGET_OPENED' })
  })

  test('keeps unread replies ahead of a proactive message', () => {
    widget.updateUnreadCount(1 /* count */)

    expect(widget.previewHost).toBeNull()

    widget.toggleButton.click()

    expect(widget.postToIframe).toHaveBeenCalledExactlyOnceWith({ type: 'WIDGET_OPENED' })
  })

  test.each(['before', 'after'])('opens a reply when its unread count arrives %s its preview', order => {
    if (order === 'before') widget.updateUnreadCount(1 /* count */)
    widget.handleMessage({
      source: widget.iframe.contentWindow,
      origin: window.location.origin,
      data: {
        type: 'REPLY_PREVIEWS',
        ...widget.previewData,
        previews: [{ key: 'support-reply', conversation: 'support-thread', name: 'Support', text: 'Your answer' }]
      }
    })
    if (order === 'after') widget.updateUnreadCount(1 /* count */)
    widget.postToIframe.mockClear()

    widget.previewHost.shadowRoot.querySelector('.open').click()

    expect(widget.postToIframe.mock.calls.map(([message]) => message)).toEqual([
      { type: 'OPEN_CONVERSATION', uuid: 'support-thread' },
      { type: 'WIDGET_OPENED' }
    ])
  })

  test('restores the proactive bubble when the unread count clears', () => {
    widget.updateUnreadCount(1 /* count */)
    expect(widget.previewHost).toBeNull()

    widget.updateUnreadCount(0 /* count */)

    expect(widget.previewHost.shadowRoot.querySelector('.text').textContent).toBe('Need help choosing a plan?')

    widget.previewHost.shadowRoot.querySelector('.open').click()

    expect(widget.postToIframe).toHaveBeenCalledWith({ type: 'CAMPAIGN_EVENT', event: 'opened', id: 'pricing-message' })
  })

  test('does not open a proactive message without a visible bubble', () => {
    widget.hideLauncher = true
    widget.renderPreviews()

    widget.showChat()

    expect(widget.postToIframe).toHaveBeenCalledExactlyOnceWith({ type: 'WIDGET_OPENED' })
  })
})

describe('host theme synchronization', () => {
  const settings = {
    theme: 'system',
    launcher: { position: 'right', spacing: { side: 20, bottom: 20 }, icon_scale: 100 },
    branding: {
      light: { launcher: { color: '#ffffff', logo_url: 'https://shop.ok-ai.im/light.png' } },
      dark: { launcher: { color: '#111111', logo_url: 'https://shop.ok-ai.im/dark.png' } }
    }
  }

  test('passes initial theme to iframe URL and syncs launcher and iframe on setTheme', () => {
    const themed = new window.Libredesk({ baseURL: window.location.origin, inboxID: 'test', theme: 'dark' })
    vi.spyOn(themed, 'postToIframe').mockImplementation(() => {})
    vi.spyOn(themed, 'renderPreviews').mockImplementation(() => {})
    themed.widgetSettings = settings
    themed.createElements()

    expect(themed.iframe.src).toContain('&theme=dark')
    expect(themed.defaultIcon.src).toBe('https://shop.ok-ai.im/dark.png')

    // 未 widgetLoaded 前切换主题：立即更新启动器并在 WIDGET_LOADED 时补发 SET_THEME
    themed.setTheme('light')
    expect(themed.defaultIcon.src).toBe('https://shop.ok-ai.im/light.png')
    expect(themed.postToIframe).not.toHaveBeenCalled()

    themed.handleWidgetLoaded()
    expect(themed.postToIframe).toHaveBeenCalledWith({ type: 'SET_THEME', theme: 'light' })

    // widgetLoaded 之后再次切换主题：实时更新启动器并通知 iframe
    themed.postToIframe.mockClear()
    themed.setTheme('dark')
    expect(themed.defaultIcon.src).toBe('https://shop.ok-ai.im/dark.png')
    expect(themed.postToIframe).toHaveBeenCalledWith({ type: 'SET_THEME', theme: 'dark' })

    // 非法值归一化为空，回退到收件箱默认配置
    themed.postToIframe.mockClear()
    themed.setTheme('invalid')
    expect(themed.theme).toBe('')
    expect(themed.postToIframe).toHaveBeenCalledWith({ type: 'SET_THEME', theme: '' })

    themed.destroy()
  })

  test('inverts proactive and reply preview bubbles against page theme and updates in place', () => {
    const themed = new window.Libredesk({ baseURL: window.location.origin, inboxID: 'test', theme: 'light' })
    vi.spyOn(themed, 'postToIframe').mockImplementation(() => {})
    themed.widgetSettings = settings
    themed.createElements()
    themed.widgetLoaded = true
    themed.previewData = {
      identity: 'visitor',
      previews: [],
      theme: { background: 'rgb(253, 253, 253)', foreground: 'rgb(3, 3, 3)' },
      labels: { open: '打开', dismiss: '关闭', dismissAll: '全部关闭' }
    }
    themed.campaignData = {
      id: 'welcome-message',
      snapshot: { sender: 'OKAI 客服', message: '需要帮忙挑选套餐吗？' }
    }

    // 浅色页面：主动消息弹窗使用深色反色卡片
    themed.renderPreviews()
    const initialHost = themed.previewHost
    const card = initialHost.shadowRoot.querySelector('.card')
    const close = initialHost.shadowRoot.querySelector('.close')
    expect(card.style.background).toBe('rgb(19, 20, 19)')
    expect(card.style.color).toBe('rgb(236, 238, 237)')
    expect(card.style.border).toBe('1px solid rgb(40, 42, 41)')
    expect(close.style.background).toBe('rgb(19, 20, 19)')
    expect(initialHost.style.getPropertyValue('--muted')).toBe('hsl(120 1% 74%)')
    expect(initialHost.style.getPropertyValue('--page-muted')).toBe('hsl(0 0% 27%)')

    // 切到深色页面：原位切换为浅色反色卡片，不重建 Shadow DOM
    themed.setTheme('dark')
    expect(themed.previewHost).toBe(initialHost)
    expect(card.style.background).toBe('rgb(253, 253, 253)')
    expect(card.style.color).toBe('rgb(3, 3, 3)')
    expect(card.style.border).toBe('1px solid rgb(232, 232, 232)')
    expect(close.style.background).toBe('rgb(253, 253, 253)')
    expect(initialHost.style.getPropertyValue('--muted')).toBe('hsl(0 0% 27%)')
    expect(initialHost.style.getPropertyValue('--page-muted')).toBe('hsl(120 1% 74%)')

    // 随后 iframe 同步回传 REPLY_PREVIEWS 时签名一致，不触发重绘闪烁
    themed.handleMessage({
      source: themed.iframe.contentWindow,
      origin: window.location.origin,
      data: {
        type: 'REPLY_PREVIEWS',
        ...themed.previewData,
        theme: { background: 'rgb(19, 20, 19)', foreground: 'rgb(236, 238, 237)' }
      }
    })
    expect(themed.previewHost).toBe(initialHost)

    // 客服未读回复浮窗气泡同步反色（深色页面下为浅色卡片，外侧「全部关闭」用浅灰适配深色页）
    themed.campaignData = null
    themed.unreadCount = 2
    themed.handleMessage({
      source: themed.iframe.contentWindow,
      origin: window.location.origin,
      data: {
        type: 'REPLY_PREVIEWS',
        ...themed.previewData,
        previews: [
          { key: 'reply-1', conversation: 'conv-1', name: '客服 A', text: '您好，订单已处理' },
          { key: 'reply-2', conversation: 'conv-1', name: '客服 A', text: '请问还有其他问题吗？' }
        ]
      }
    })
    const replyCards = themed.previewHost.shadowRoot.querySelectorAll('.card')
    expect(replyCards).toHaveLength(2)
    expect(replyCards[0].style.background).toBe('rgb(253, 253, 253)')
    expect(themed.previewHost.shadowRoot.querySelector('.all').textContent).toBe('全部关闭')

    // 切回浅色页面：未读回复气泡原位切回深色反色卡片
    const replyHost = themed.previewHost
    themed.setTheme('light')
    expect(themed.previewHost).toBe(replyHost)
    expect(replyCards[0].style.background).toBe('rgb(19, 20, 19)')
    expect(replyHost.style.getPropertyValue('--page-muted')).toBe('hsl(0 0% 27%)')

    themed.destroy()
  })
})
