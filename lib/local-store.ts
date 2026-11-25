'use client'

import { useSyncExternalStore } from 'react'

/** Tiny persisted store on top of useSyncExternalStore (SSR-safe, syncs across tabs). */
export function createLocalStore<T>(key: string, fallback: T) {
  let cache: T = fallback
  let loaded = false
  const listeners = new Set<() => void>()

  function load() {
    if (loaded || typeof window === 'undefined') return
    loaded = true
    try {
      const raw = window.localStorage.getItem(key)
      if (raw) cache = JSON.parse(raw) as T
    } catch {
      cache = fallback
    }
  }

  function emit() {
    listeners.forEach((l) => l())
  }

  function subscribe(listener: () => void) {
    listeners.add(listener)
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return
      loaded = false
      load()
      emit()
    }
    window.addEventListener('storage', onStorage)
    return () => {
      listeners.delete(listener)
      window.removeEventListener('storage', onStorage)
    }
  }

  function get() {
    load()
    return cache
  }

  function set(next: T) {
    cache = next
    loaded = true
    try {
      window.localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // storage full or unavailable: keep the in-memory value for this session
    }
    emit()
  }

  function useStore() {
    return useSyncExternalStore(subscribe, get, () => fallback)
  }

  return { get, set, useStore }
}
