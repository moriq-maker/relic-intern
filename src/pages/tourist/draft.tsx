import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { PaymentMethod } from '@/types'
import { addDays, toISODate } from '@/lib/format'

export interface Draft {
  pickupId?: string
  destinationId?: string
  date: string
  time?: string
  passengers: number
  note: string
  payment: PaymentMethod
}

const KEY = 'chiho-shuttle-draft'
const initial = (): Draft => ({ pickupId: 'p-ohara-st', date: toISODate(addDays(new Date(), 1)), passengers: 2, note: '', payment: 'card' })

interface Ctx {
  draft: Draft
  patch: (p: Partial<Draft>) => void
  reset: () => void
}
const DraftCtx = createContext<Ctx | null>(null)

export function DraftProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<Draft>(() => {
    try {
      const raw = sessionStorage.getItem(KEY)
      if (raw) return { ...initial(), ...JSON.parse(raw) }
    } catch {
      /* noop */
    }
    return initial()
  })
  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(draft))
    } catch {
      /* noop */
    }
  }, [draft])
  const value = useMemo<Ctx>(
    () => ({ draft, patch: (p) => setDraft((d) => ({ ...d, ...p })), reset: () => setDraft(initial()) }),
    [draft],
  )
  return <DraftCtx.Provider value={value}>{children}</DraftCtx.Provider>
}

export function useDraft() {
  const c = useContext(DraftCtx)
  if (!c) throw new Error('DraftProvider missing')
  return c
}
