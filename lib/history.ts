'use client'

import type { TaskId } from '@/lib/limits'
import { createLocalStore } from '@/lib/local-store'

export type HistoryItem = {
  id: string
  task: TaskId
  input: string
  output: string
  /** Short human readable summary of the options used, e.g. "Essay · Formal · Medium". */
  meta: string
  /** Raw option values so a task can be reopened exactly as it was run. */
  params: Record<string, string>
  model?: string
  createdAt: number
}

export type Settings = { saveHistory: boolean }

const MAX_ITEMS = 100
const EMPTY_HISTORY: HistoryItem[] = []

const historyStore = createLocalStore<HistoryItem[]>('textgen:history:v1', EMPTY_HISTORY)
const settingsStore = createLocalStore<Settings>('textgen:settings:v1', { saveHistory: true })

export const useHistory = () => historyStore.useStore()
export const useSettings = () => settingsStore.useStore()

export function updateSettings(patch: Partial<Settings>) {
  settingsStore.set({ ...settingsStore.get(), ...patch })
}

export function addHistory(entry: Omit<HistoryItem, 'id' | 'createdAt'>) {
  if (!settingsStore.get().saveHistory) return null
  const item: HistoryItem = { ...entry, id: crypto.randomUUID(), createdAt: Date.now() }
  historyStore.set([item, ...historyStore.get()].slice(0, MAX_ITEMS))
  return item
}

export function removeHistory(id: string) {
  historyStore.set(historyStore.get().filter((i) => i.id !== id))
}

export function clearHistory() {
  historyStore.set(EMPTY_HISTORY)
}

export function findHistory(id: string | null) {
  if (!id) return undefined
  return historyStore.get().find((i) => i.id === id)
}

export const TASK_META = {
  generate: { label: 'Text Generation', short: 'Generate', href: '/dashboard/generate' },
  translate: { label: 'Translation', short: 'Translate', href: '/dashboard/translate' },
  summarize: { label: 'Summarization', short: 'Summarize', href: '/dashboard/summarize' },
} as const satisfies Record<TaskId, { label: string; short: string; href: string }>
