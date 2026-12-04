'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

export type TaskError = { code: string; message: string }
export type TaskStatus = 'idle' | 'loading' | 'success' | 'error'

type WorkerMessage =
  | { id: number; type: 'progress'; status: string }
  | { id: number; type: 'result'; data: GenerationResult }
  | { id: number; type: 'error'; error: TaskError }

export function useTask<TBody, TData>(endpoint: string) {
  const [status, setStatus] = useState<TaskStatus>('idle')
  const [data, setData] = useState<TData | null>(null)
  const [error, setError] = useState<TaskError | null>(null)
  const [progress, setProgress] = useState<string | null>(null)
  const worker = useRef<Worker | null>(null)
  const sequence = useRef(0)
  const active = useRef(0)

  useEffect(() => () => {
    sequence.current += 1
    worker.current?.terminate()
    worker.current = null
  }, [])

  const run = useCallback(async (body: TBody): Promise<TData | null> => {
    const task = endpoint.split('/').pop()
    if (!['generate', 'translate', 'summarize'].includes(task || '')) {
      setError({ code: 'UNSUPPORTED_TASK', message: 'This AI task is not supported.' })
      setStatus('error')
      return null
    }

    const id = ++sequence.current
    active.current = id
    setStatus('loading')
    setError(null)
    setProgress('Preparing local AI…')

    try {
      if (!worker.current) worker.current = new Worker('/workers/lexi-ai-worker.js', { type: 'module' })
      const current = worker.current
      return await new Promise<TData | null>((resolve) => {
        const cleanup = () => {
          current.removeEventListener('message', onMessage)
          current.removeEventListener('error', onError)
        }
        const onMessage = (event: MessageEvent<WorkerMessage>) => {
          const message = event.data
          if (message.id !== id || active.current !== id) return
          if (message.type === 'progress') { setProgress(message.status); return }
          cleanup()
          active.current = 0
          if (message.type === 'result') {
            const result = message.data as TData
            setData(result)
            setProgress(null)
            setStatus('success')
            resolve(result)
          } else {
            setError(message.error)
            setProgress(null)
            setStatus('error')
            resolve(null)
          }
        }
        const onError = () => {
          cleanup()
          if (active.current !== id) return resolve(null)
          active.current = 0
          setError({ code: 'LOCAL_MODEL_ERROR', message: 'The local AI model could not start. Try a recent Chrome or Edge browser and reload the page.' })
          setProgress(null)
          setStatus('error')
          resolve(null)
        }
        current.addEventListener('message', onMessage)
        current.addEventListener('error', onError)
        current.postMessage({ id, task, input: body })
      })
    } catch {
      setError({ code: 'LOCAL_MODEL_ERROR', message: 'Your browser could not start the local AI model. Reload the page and try again.' })
      setProgress(null)
      setStatus('error')
      return null
    }
  }, [endpoint])

  const reset = useCallback(() => {
    sequence.current += 1
    active.current = 0
    setStatus('idle')
    setData(null)
    setError(null)
    setProgress(null)
  }, [])

  return { run, reset, status, data, error, progress, isLoading: status === 'loading', setData }
}

export type GenerationResult = {
  output: string
  model: string
  latencyMs: number
}
