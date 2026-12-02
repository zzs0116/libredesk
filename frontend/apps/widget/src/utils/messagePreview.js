const attachmentTerm = (contentType = '') => {
  if (contentType.startsWith('image/')) return 'globals.terms.image'
  if (contentType.startsWith('video/')) return 'globals.terms.video'
  if (contentType.startsWith('audio/')) return 'globals.terms.audio'
  return 'globals.terms.file'
}

export const isRatingPrompt = (message) => message?.is_csat || message?.meta?.is_csat

export const lastMessagePreview = (lastMessage, t) => {
  if (isRatingPrompt(lastMessage)) return t('globals.messages.pleaseRateConversation')
  const content = lastMessage?.content?.trim()
  if (content) return content
  const attachment = lastMessage?.attachments?.[0]
  if (!attachment) return ''
  return t(attachmentTerm(attachment.content_type), 1)
}

export const messageAuthorName = (message, t, { fullName = false } = {}) => {
  if (message?.is_system) return t('widget.systemSender')
  const author = message?.author
  if (author?.type === 'contact' || author?.type === 'visitor') {
    return t('globals.terms.you')
  }
  if (!fullName) return author?.first_name || ''
  return [author?.first_name, author?.last_name].filter(Boolean).join(' ')
}
