/**
 * データ取得フック。UI はここ経由でのみデータを参照する。
 * Supabase 導入時は useQuery (TanStack Query) + supabase クライアントに差し替える。
 */
import { useMemo } from 'react'
import { useDb } from '@/services/db'
import { placeMap } from '@/lib/domain'

export function useSession() {
  const s = useDb()
  return s.session
}

export function useCurrentTourist() {
  const s = useDb()
  return s.tourists.find((t) => t.id === s.session.touristId)!
}

export function useCurrentOperator() {
  const s = useDb()
  return s.operators.find((o) => o.id === s.session.operatorId)!
}

export function useCurrentDriver() {
  const s = useDb()
  return s.drivers.find((d) => d.id === s.session.driverId)!
}

export function usePlaces() {
  const s = useDb()
  const byId = useMemo(() => placeMap(s.places), [s.places])
  return { places: s.places, byId }
}

export function useLookup() {
  const s = useDb()
  return useMemo(
    () => ({
      place: (id: string) => s.places.find((p) => p.id === id)!,
      area: (id: string) => s.areas.find((a) => a.id === id)!,
      tourist: (id: string) => s.tourists.find((t) => t.id === id),
      driver: (id: string | null) => (id ? s.drivers.find((d) => d.id === id) : undefined),
      operator: (id: string) => s.operators.find((o) => o.id === id)!,
    }),
    [s],
  )
}
