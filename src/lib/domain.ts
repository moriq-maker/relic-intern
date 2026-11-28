/**
 * 業務ロジック (純粋関数)。UI・ストアから独立しているため、
 * Supabase 接続後も Edge Function / RPC へそのまま移植できる。
 */
import type { Area, Booking, BookingStatus, DbState, Driver, Place, TripStatus } from '@/types'
import { addDays, addMinutes, timeToMin, toISODate, todayISO, weekdayOf } from './format'

export const TRIP_STEPS: TripStatus[] = ['assigned', 'pickup', 'arrived', 'riding', 'done']

export const TRIP_LABEL: Record<TripStatus, string> = {
  assigned: '配車確定',
  pickup: '迎車中',
  arrived: '到着済み',
  riding: '乗車中',
  done: '送迎完了',
}

export const BOOKING_LABEL: Record<BookingStatus, string> = {
  requested: '承認待ち',
  approved: '予約確定',
  rejected: '承認されませんでした',
  cancelled: 'キャンセル済み',
  completed: '送迎完了',
}

export const CATEGORY_LABEL = {
  station: '駅',
  sightseeing: '観光スポット',
  restaurant: '飲食',
  lodging: '宿',
} as const

export const PAYMENT_LABEL = { card: 'クレジットカード', paypay: 'QR決済', onsite: '乗車時に現金' } as const

export function distanceKm(a: Pick<Place, 'lat' | 'lng'>, b: Pick<Place, 'lat' | 'lng'>): number {
  const R = 6371
  const dLat = ((b.lat - a.lat) * Math.PI) / 180
  const dLng = ((b.lng - a.lng) * Math.PI) / 180
  const la1 = (a.lat * Math.PI) / 180
  const la2 = (b.lat * Math.PI) / 180
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) ** 2
  // 道なりは直線の約1.3倍
  return 2 * R * Math.asin(Math.sqrt(h)) * 1.3
}

export interface FareBreakdown {
  km: number
  base: number
  distance: number
  extraPassengers: number
  total: number
  minutes: number
}

/** 運賃 (デモ用の簡易計算) */
export function calcFare(from: Place, to: Place, passengers: number): FareBreakdown {
  const km = distanceKm(from, to)
  const base = 700
  const distance = Math.round((km * 120) / 50) * 50
  const extraPassengers = Math.max(0, passengers - 2) * 200
  const total = Math.max(900, base + distance + extraPassengers)
  return { km, base, distance, extraPassengers, total, minutes: Math.max(5, Math.round((km / 30) * 60)) }
}

export const driverReward = (fare: number, rate: number) => Math.round((fare * rate) / 10) * 10
export const platformFee = (fare: number, rate: number) => Math.round(fare * rate)

export function isActiveBooking(b: Booking) {
  return b.status === 'requested' || b.status === 'approved'
}

export function onDutyDrivers(drivers: Driver[], operatorId: string, date: string): Driver[] {
  const wd = weekdayOf(date)
  return drivers.filter((d) => d.operatorId === operatorId && d.status === 'approved' && d.weekdays.includes(wd))
}

function covers(d: Driver, time: string, durationMin = 60) {
  return timeToMin(time) >= timeToMin(d.shiftStart) && timeToMin(time) + durationMin <= timeToMin(d.shiftEnd) + 30
}

export type SlotStatus = 'available' | 'few' | 'full' | 'soon' | 'closed'

export interface Slot {
  time: string
  status: SlotStatus
  free: number
}

export const MIN_LEAD_MINUTES = 120

export function listSlots(
  state: Pick<DbState, 'bookings' | 'drivers'>,
  area: Area,
  date: string,
  passengers: number,
  now: Date = new Date(),
): Slot[] {
  const slots: Slot[] = []
  const closed = area.closedWeekdays.includes(weekdayOf(date))
  const duty = onDutyDrivers(state.drivers, area.operatorId, date)
  const active = state.bookings.filter((b) => b.operatorId === area.operatorId && b.date === date && isActiveBooking(b))
  for (let m = timeToMin(area.serviceStart); m <= timeToMin(area.serviceEnd) - 60; m += 30) {
    const time = addMinutes('00:00', m)
    if (closed) {
      slots.push({ time, status: 'closed', free: 0 })
      continue
    }
    const slotDate = new Date(`${date}T${time}:00`)
    if (slotDate.getTime() - now.getTime() < MIN_LEAD_MINUTES * 60_000) {
      slots.push({ time, status: 'soon', free: 0 })
      continue
    }
    const supply = duty.filter((d) => covers(d, time) && d.capacity >= passengers).length
    const demand = active.filter((b) => Math.abs(timeToMin(b.time) - m) < 60).length
    const free = Math.max(0, supply - demand)
    slots.push({ time, status: free === 0 ? 'full' : free === 1 ? 'few' : 'available', free })
  }
  return slots
}

export interface HourLoad {
  hour: number
  demand: number
  supply: number
}

export function hourlyLoad(state: Pick<DbState, 'bookings' | 'drivers'>, operatorId: string, date: string): HourLoad[] {
  const duty = onDutyDrivers(state.drivers, operatorId, date)
  const active = state.bookings.filter((b) => b.operatorId === operatorId && b.date === date && isActiveBooking(b))
  const out: HourLoad[] = []
  for (let h = 8; h < 18; h++) {
    const supply = duty.filter((d) => timeToMin(d.shiftStart) <= h * 60 && timeToMin(d.shiftEnd) > h * 60).length
    const demand = active.filter((b) => Math.floor(timeToMin(b.time) / 60) === h).length
    out.push({ hour: h, demand, supply })
  }
  return out
}

export interface ShortageAlert {
  date: string
  hour: number
  demand: number
  supply: number
}

export function shortageAlerts(state: Pick<DbState, 'bookings' | 'drivers' | 'areas'>, operatorId: string, days = 7): ShortageAlert[] {
  const res: ShortageAlert[] = []
  const closedAll = (date: string) =>
    state.areas.filter((a) => a.operatorId === operatorId).every((a) => a.closedWeekdays.includes(weekdayOf(date)))
  for (let i = 0; i < days; i++) {
    const date = toISODate(addDays(new Date(), i))
    if (closedAll(date)) continue
    for (const l of hourlyLoad(state, operatorId, date)) {
      if (l.demand > l.supply) res.push({ date, hour: l.hour, demand: l.demand, supply: l.supply })
    }
  }
  return res
}

/** 同時刻帯に既に別の送迎が入っているか */
export function driverConflict(bookings: Booking[], driverId: string, date: string, time: string, excludeId?: string): Booking | undefined {
  return bookings.find(
    (b) =>
      b.id !== excludeId &&
      b.driverId === driverId &&
      b.date === date &&
      isActiveBooking(b) &&
      Math.abs(timeToMin(b.time) - timeToMin(time)) < 60,
  )
}

export function needsDriver(b: Booking) {
  return b.status === 'approved' && !b.driverId
}

export function isPast(b: Booking) {
  return b.status === 'completed' || b.status === 'cancelled' || b.status === 'rejected' || b.tripStatus === 'done'
}

/** キャンセル料: 乗車24時間前まで無料 / 以降は運賃の50% */
export function cancelFeeFor(b: Booking, now = new Date()): number {
  const start = new Date(`${b.date}T${b.time}:00`)
  const hours = (start.getTime() - now.getTime()) / 3_600_000
  return hours >= 24 ? 0 : Math.round(b.fare * 0.5)
}

export function nextHalfHour(offsetMin = 0): string {
  const now = new Date()
  const m = Math.ceil((now.getHours() * 60 + now.getMinutes()) / 30) * 30 + offsetMin
  return addMinutes('00:00', Math.min(Math.max(m, 9 * 60), 17 * 60))
}

export const isToday = (date: string) => date === todayISO()

export function placeMap(places: Place[]): Record<string, Place> {
  return Object.fromEntries(places.map((p) => [p.id, p]))
}
