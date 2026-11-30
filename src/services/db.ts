/**
 * インメモリ + localStorage のデータストア。
 * ここが「データ層」の境界。Supabase 導入時は services/api.ts と hooks/data.ts の
 * 実装だけを差し替えれば、UI コンポーネントは変更不要。
 */
import { useSyncExternalStore } from 'react'
import type { DbState } from '@/types'
import { buildSeed, DB_VERSION } from '@/data/seed'
import { areas as masterAreas, places as masterPlaces } from '@/data/master'

const KEY = 'chiho-shuttle-demo-v1'

/**
 * 保存済みデータの「場所」「エリア」に、コード側の最新の写真設定を反映する。
 * (写真を差し替えても、ブラウザに保存された古いデータに隠れて表示が変わらない問題を防ぐ)
 * 操作で変えた項目 (乗降場所のON/OFF など) はそのまま残す。
 */
function withMasterAssets(s: DbState): DbState {
  const photoOf = <T extends { id: string; photoUrl?: string }>(list: T[]) => new Map(list.map((x) => [x.id, x.photoUrl]))
  const pp = photoOf(masterPlaces)
  const ap = photoOf(masterAreas)
  return {
    ...s,
    places: s.places.map((p) => ({ ...p, photoUrl: pp.get(p.id) })),
    areas: s.areas.map((a) => ({ ...a, photoUrl: ap.get(a.id) })),
  }
}

function load(): DbState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as DbState
      if (parsed.version === DB_VERSION) return withMasterAssets(parsed)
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
