import 'server-only'

const WINDOW_MS = 60_000
const MAX_REQUESTS = 20

const hits = new Map<string, number[]>()

/** Best-effort, per-instance limiter that protects the AI budget from accidental floods. */
export function checkRateLimit(key: string) {
  const now = Date.now()
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS)

  if (recent.length >= MAX_REQUESTS) {
    hits.set(key, recent)
    return { allowed: false as const, retryAfter: Math.max(1, Math.ceil((WINDOW_MS - (now - recent[0])) / 1000)) }
  }

  recent.push(now)
  hits.set(key, recent)

  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k)
  }
  return { allowed: true as const }
}
