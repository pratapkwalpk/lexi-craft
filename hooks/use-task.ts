'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export type TaskError = { code: string; message: string }

type ApiSuccess<D> = { ok: true; data: D }
type ApiFailure = { ok: false; error: TaskError }

export type TaskStatus = 'idle' | 'loading' | 'success' | 'error'

/** Calls one of the /api/* endpoints with cancellation, structured errors, and status tracking. */
export function useTask<TBody, TData>(endpoint: string) {
  const [status, setStatus] = useState<TaskStatus>('idle')
  const [data, setData] = useState<TData | null>(null)
  const [error, setError] = useState<TaskError | null>(null)
  const controller = useRef<AbortController | null>(null)

  useEffect(() => () => controller.current?.abort(), [])

  const run = useCallback(
    async (body: TBody): Promise<TData | null> => {
      controller.current?.abort()
      const current = new AbortController()
      controller.current = current
      setStatus('loading')
      setError(null)

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
          signal: current.signal,
        })
        const json = (await response.json().catch(() => null)) as ApiSuccess<TData> | ApiFailure | null

        if (!json || !response.ok || !json.ok) {
          const failure = json && !json.ok ? json.error : null
          throw failure ?? { code: 'INTERNAL_ERROR', message: 'The server returned an unexpected response.' }
        }
        setData(json.data)
        setStatus('success')
        return json.data
      } catch (e) {
        if (current.signal.aborted) return null
        const failure =
          e && typeof e === 'object' && 'code' in e && 'message' in e
            ? (e as TaskError)
            : { code: 'NETWORK_ERROR', message: 'Could not reach the server. Check your connection and try again.' }
        setError(failure)
        setStatus('error')
        return null
      }
    },
    [endpoint],
  )

  const reset = useCallback(() => {
    controller.current?.abort()
    setStatus('idle')
    setData(null)
    setError(null)
  }, [])

  return { run, reset, status, data, error, isLoading: status === 'loading', setData }
}

export type GenerationResult = {
  output: string
  model: string
  latencyMs: number
}
