/**
 * インメモリ + localStorage のデータストア。
 * ここが「データ層」の境界。Supabase 導入時は services/api.ts と hooks/data.ts の
 * 実装だけを差し替えれば、UI コンポーネントは変更不要。
 */
import { useSyncExternalStore } from 'react'
import type { DbState } from '@/types'
import { buildSeed, DB_VERSION } from '@/data/seed'

const KEY = 'chiho-shuttle-demo-v1'

function load(): DbState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DbState
      if (parsed.version === DB_VERSION) return parsed
    }
  } catch {
    /* ignore */
  }
  return buildSeed()
}

let state: DbState = load()
const listeners = new Set<() => void>()

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* ignore */
  }
}

export const getState = () => state

export function setState(updater: (s: DbState) => DbState) {
  state = updater(state)
  persist()
  listeners.forEach((l) => l())
}

export function resetState() {
  const session = state.session
  state = { ...buildSeed(), session }
  persist()
  listeners.forEach((l) => l())
}

export function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useDb(): DbState {
  return useSyncExternalStore(subscribe, getState, getState)
}
