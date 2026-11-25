'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { useHistory, type HistoryItem } from '@/lib/history'
import type { TaskId } from '@/lib/limits'

/** When a workspace is opened via `?history=<id>`, hands the saved entry to `apply` exactly once. */
export function useRestoreFromHistory(task: TaskId, apply: (item: HistoryItem) => void) {
  const id = useSearchParams().get('history')
  const history = useHistory()
  const applied = useRef<string | null>(null)
  const applyRef = useRef(apply)

  useEffect(() => {
    applyRef.current = apply
  })

  useEffect(() => {
    if (!id || applied.current === id) return
    const item = history.find((entry) => entry.id === id && entry.task === task)
    if (!item) return
    applied.current = id
    applyRef.current(item)
  }, [id, history, task])
}
