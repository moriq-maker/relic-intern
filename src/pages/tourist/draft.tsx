import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { PaymentMethod } from '@/types'
import { addDays, toISODate } from '@/lib/format'
import { initialStay, type StayPlan } from '@/lib/legs'

export interface Draft {
  mode: 'oneway' | 'stay'
  pickupId?: string
  destinationId?: string
  date: string
  time?: string
  returnEnabled: boolean
  /** 帰りの日付。未指定は行きと同じ日(日帰り)。宿泊なら翌日以降も選べる */
  returnDate?: string
  returnTime?: string
  passengers: number
  note: string
  payment: PaymentMethod
  stay: StayPlan
}

const KEY = 'chiho-shuttle-draft-v2'
const tomorrow = () => toISODate(addDays(new Date(), 1))
const initial = (): Draft => ({
  mode: 'oneway',
  pickupId: 'p-ohara-st',
  date: tomorrow(),
  returnEnabled: false,
  passengers: 2,
  note: '',
  payment: 'card',
  stay: initialStay(tomorrow()),
})

interface Ctx {
  draft: Draft
  patch: (p: Partial<Draft>) => void
  patchStay: (p: Partial<StayPlan>) => void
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
    () => ({
      draft,
      patch: (p) => setDraft((d) => ({ ...d, ...p })),
      patchStay: (p) => setDraft((d) => ({ ...d, stay: { ...d.stay, ...p } })),
      reset: () => setDraft(initial()),
    }),
    [draft],
  )
  return <DraftCtx.Provider value={value}>{children}</DraftCtx.Provider>
}

export function useDraft() {
  const c = useContext(DraftCtx)
  if (!c) throw new Error('DraftProvider missing')
  return c
}
