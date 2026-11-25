export function countWords(text: string) {
  const trimmed = text.trim()
  if (!trimmed) return 0
  // CJK scripts are not space separated, so count each ideograph as a word.
  const cjk = trimmed.match(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g)?.length ?? 0
  const rest = trimmed.replace(/[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/g, ' ')
  const words = rest.split(/\s+/).filter(Boolean).length
  return words + cjk
}

export function compressionPercent(original: number, summary: number) {
  if (original <= 0) return 0
  return Math.max(0, Math.round((1 - summary / original) * 100))
}

/** Strips light markdown so copied/downloaded text is clean. */
export function markdownToPlain(text: string) {
  return text
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^\s*[*•]\s+/gm, '- ')
    .trim()
}

export function truncate(text: string, max: number) {
  const clean = text.replace(/\s+/g, ' ').trim()
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean
}

export function formatDateTime(timestamp: number) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(timestamp)
}

export function timeAgo(timestamp: number) {
  const seconds = Math.round((Date.now() - timestamp) / 1000)
  if (seconds < 45) return 'just now'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `${minutes} min ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} hr ago`
  const days = Math.round(hours / 24)
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`
  return formatDateTime(timestamp)
}
