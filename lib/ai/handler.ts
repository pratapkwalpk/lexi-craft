import 'server-only'
import { NextResponse } from 'next/server'
import type { z } from 'zod'
import type { TaskId } from '@/lib/limits'
import { checkRateLimit } from './rate-limit'
import { routeTask, type TaskInputs } from './router'

export type ErrorCode =
  | 'INVALID_JSON'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'AI_NOT_CONFIGURED'
  | 'AI_UPSTREAM_ERROR'
  | 'AI_EMPTY_RESPONSE'
  | 'AI_BILLING_REQUIRED'
  | 'AI_TIMEOUT'
  | 'INTERNAL_ERROR'

function fail(status: number, code: ErrorCode, message: string, extra?: Record<string, unknown>, headers?: HeadersInit) {
  return NextResponse.json({ ok: false, error: { code, message, ...extra } }, { status, headers })
}

function clientKey(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || 'anonymous'
}

function describeError(error: unknown) {
  const err = error as { name?: string; message?: string; statusCode?: number }
  const name = err?.name ?? ''
  const status = err?.statusCode
  const message = err?.message ?? ''

  if (/free AI Gateway credit|add a credit card|payment method/i.test(message)) {
    return fail(
      402,
      'AI_BILLING_REQUIRED',
      'The AI Gateway for this Vercel team needs a payment method before it can serve requests. Add a credit card in the Vercel dashboard under AI Gateway, then try again.',
    )
  }
  if (name === 'TimeoutError' || name === 'AbortError' || /timed out|due to timeout/i.test(message)) {
    return fail(504, 'AI_TIMEOUT', 'The AI model took too long to respond. Try a shorter input or try again.')
  }
  if (
    name === 'GatewayAuthenticationError' ||
    status === 401 ||
    /AI_GATEWAY_API_KEY|OIDC|authenticat/i.test(message)
  ) {
    return fail(
      503,
      'AI_NOT_CONFIGURED',
      'The AI service is not configured yet. Add an AI Gateway credential (AI_GATEWAY_API_KEY) to this project’s environment variables, or deploy to Vercel where authentication is automatic.',
    )
  }
  if (name === 'GatewayRateLimitError' || status === 429) {
    return fail(429, 'RATE_LIMITED', 'The AI provider is rate limiting requests. Please wait a moment and try again.')
  }
  if (name === 'GatewayModelNotFoundError' || status === 404) {
    return fail(
      502,
      'AI_UPSTREAM_ERROR',
      'The configured AI model could not be found. Check the TEXTGEN_*_MODEL environment variables.',
    )
  }
  if (name === 'EmptyOutputError') {
    return fail(502, 'AI_EMPTY_RESPONSE', 'The model returned an empty response. Please try again or rephrase your input.')
  }
  if (name.startsWith('Gateway') || name.startsWith('AI_') || status) {
    return fail(502, 'AI_UPSTREAM_ERROR', 'The AI provider could not complete the request. Please try again shortly.')
  }
  return fail(500, 'INTERNAL_ERROR', 'Something went wrong while processing your request.')
}

/** Shared pipeline: parse → validate → rate limit → route to model → structured JSON. */
export async function handleTask<T extends TaskId>(
  request: Request,
  task: T,
  schema: z.ZodType<TaskInputs[T]>,
) {
  const limit = checkRateLimit(`${task}:${clientKey(request)}`)
  if (!limit.allowed) {
    return fail(
      429,
      'RATE_LIMITED',
      `Too many requests. Please try again in ${limit.retryAfter} seconds.`,
      undefined,
      { 'Retry-After': String(limit.retryAfter) },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return fail(400, 'INVALID_JSON', 'Request body must be valid JSON.')
  }

  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    const issue = parsed.error.issues[0]
    return fail(400, 'VALIDATION_ERROR', issue?.message ?? 'Invalid request.', {
      field: issue?.path.join('.') || undefined,
    })
  }

  try {
    const data = await routeTask(task, parsed.data)
    return NextResponse.json({ ok: true, task, data })
  } catch (error) {
    console.error(`[textgen] ${task} failed:`, error instanceof Error ? `${error.name}: ${error.message}` : error)
    return describeError(error)
  }
}
