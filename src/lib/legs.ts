/**
 * 予約プラン（片道 / 往復 / 宿泊プラン）を、実際に予約する「送迎1本ごと(leg)」へ展開する。
 */
import type { Place } from '@/types'
import { addDays, parseISODate, timeToMin, toISODate } from './format'

export interface Leg {
  key: string
  label: string
  pickupId: string
  destinationId: string
  date: string
  time?: string
}

export interface Outing {
  date: string
  enabled: boolean
  destinationId?: string
  outTime?: string
  backTime?: string
}

export interface StayPlan {
  lodgingId?: string
  stationId: string
  checkIn: string
  nights: number
  arrivalTime?: string
  departTime?: string
  outings: Outing[]
}

export const initialStay = (checkIn: string): StayPlan => ({ stationId: 'p-ohara-st', checkIn, nights: 2, outings: [] })

export const checkOutDate = (s: Pick<StayPlan, 'checkIn' | 'nights'>) => toISODate(addDays(parseISODate(s.checkIn), s.nights))

/** チェックインからチェックアウトまでの日付 */
export function stayDays(s: Pick<StayPlan, 'checkIn' | 'nights'>): string[] {
  return Array.from({ length: s.nights + 1 }, (_, i) => toISODate(addDays(parseISODate(s.checkIn), i)))
}

export function stayLegs(s: StayPlan): Leg[] {
  if (!s.lodgingId) return []
  const out: Leg[] = [
    { key: 'arrival', label: '宿へ向かう（到着）', pickupId: s.stationId, destinationId: s.lodgingId, date: s.checkIn, time: s.arrivalTime },
  ]
  ;[...s.outings]
    .sort((a, b) => a.date.localeCompare(b.date))
    .filter((o) => o.enabled && o.destinationId)
    .forEach((o) => {
      out.push({ key: `out-${o.date}`, label: 'お出かけ（宿から）', pickupId: s.lodgingId!, destinationId: o.destinationId!, date: o.date, time: o.outTime })
      out.push({ key: `back-${o.date}`, label: 'お出かけ（宿へ戻る）', pickupId: o.destinationId!, destinationId: s.lodgingId!, date: o.date, time: o.backTime })
    })
  out.push({ key: 'departure', label: '駅へ向かう（ご帰宅）', pickupId: s.lodgingId, destinationId: s.stationId, date: checkOutDate(s), time: s.departTime })
  return out
}

export function onewayLegs(o: { pickupId?: string; destinationId?: string; date: string; time?: string; returnEnabled: boolean; returnDate?: string; returnTime?: string }): Leg[] {
  if (!o.pickupId || !o.destinationId) return []
  const legs: Leg[] = [{ key: 'outbound', label: o.returnEnabled ? '行き' : '', pickupId: o.pickupId, destinationId: o.destinationId, date: o.date, time: o.time }]
  if (o.returnEnabled) legs.push({ key: 'return', label: '帰り', pickupId: o.destinationId, destinationId: o.pickupId, date: o.returnDate && o.returnDate >= o.date ? o.returnDate : o.date, time: o.returnTime })
  return legs
}

/** 帰りの送迎が妥当か。同日なら行きの1時間以上後、翌日以降(宿泊など)なら時刻の制約なし */
export function returnTimeOk(o: { date: string; time?: string; returnDate?: string; returnTime?: string }): boolean {
  if (!o.returnTime || !o.time) return false
  const rd = o.returnDate && o.returnDate >= o.date ? o.returnDate : o.date
  return rd > o.date || timeToMin(o.returnTime) - timeToMin(o.time) >= 60
}

export const legsComplete = (legs: Leg[]) => legs.length > 0 && legs.every((l) => !!l.time)

/** 同じ日の時刻の整合性を検査してエラー文を返す */
export function validateLegs(legs: Leg[], place: (id: string) => Place): string[] {
  const errs: string[] = []
  for (let i = 0; i < legs.length; i++) {
    for (let j = i + 1; j < legs.length; j++) {
      const a = legs[i]
      const b = legs[j]
      if (a.date === b.date && a.time && b.time && b.time <= a.time) {
        errs.push(`${place(b.pickupId).name} → ${place(b.destinationId).name} の時刻は、${place(a.pickupId).name} → ${place(a.destinationId).name}（${a.time}）より後にしてください。`)
      } else if (a.date === b.date && a.time && b.time && timeToMin(b.time) - timeToMin(a.time) < 60 && b.key.startsWith('back') ) {
        errs.push('お出かけの「宿を出る時刻」と「戻る時刻」は、1時間以上あけてください。')
      }
    }
  }
  return [...new Set(errs)]
}
