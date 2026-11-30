/**
 * 初期データ生成 (モックデータ)
 * 日付は「今日」基準の相対日付で生成するため、いつ開いてもデモが成立する。
 */
import type { Application, Booking, DbState, Job, Place, TripStatus } from '@/types'
import { addDays, addMinutes, minToTime, timeToMin, toISODate, weekdayOf } from '@/lib/format'
import { calcFare, driverReward, onDutyDrivers } from '@/lib/domain'
import { areas, drivers, operators, places, tourists } from './master'

export const DB_VERSION = 6

function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildSeed(): DbState {
  const rand = rng(20261128)
  const pick = <T,>(arr: T[]): T => arr[Math.floor(rand() * arr.length)]
  const pmap = Object.fromEntries(places.map((p) => [p.id, p]))
  const op = operators[0]
  const today = new Date()
  const bookings: Booking[] = []
  let seq = 100

  const mk = (o: {
    date: string
    time: string
    from: string
    to: string
    pax: number
    touristId: string
    status: Booking['status']
    driverId?: string | null
    trip?: TripStatus | null
    pay?: Booking['paymentMethod']
    created?: Date
    note?: string
  }): Booking => {
    const from = pmap[o.from] as Place
    const to = pmap[o.to] as Place
    const fare = calcFare(from, to, o.pax).total
    seq += 1
    const cancelled = o.status === 'cancelled'
    const b: Booking = {
      id: `bk-${seq}`,
      code: `IS-${String(482000 + seq * 7).slice(0, 6)}`,
      touristId: o.touristId,
      operatorId: op.id,
      areaId: from.areaId,
      pickupId: o.from,
      destinationId: o.to,
      date: o.date,
      time: o.time,
      passengers: o.pax,
      fare,
      note: o.note,
      status: o.status,
      driverId: o.driverId ?? null,
      tripStatus: o.trip ?? null,
      paymentMethod: o.pay ?? 'card',
      paymentStatus: cancelled ? 'refunded' : o.pay === 'onsite' ? 'unpaid' : 'paid',
      createdAt: (o.created ?? addDays(today, -2)).toISOString(),
    }
    bookings.push(b)
    return b
  }

  const dayStr = (n: number) => toISODate(addDays(today, n))
  const stations = ['p-ohara-st', 'p-taito-st', 'p-kuni-st']
  const spots = places.filter((p) => p.id !== 'p-nakagawa-st' && p.areaId !== 'a-nakagawa')
  const closed = (date: string) => areas[0].closedWeekdays.includes(weekdayOf(date))

  // --- 過去30日分の履歴 (運行実績) ---
  for (let off = -30; off <= -1; off++) {
    const date = dayStr(off)
    if (closed(date)) continue
    const wd = weekdayOf(date)
    const count = wd === 0 || wd === 6 ? 4 + Math.floor(rand() * 3) : 2 + Math.floor(rand() * 3)
    const duty = onDutyDrivers(drivers, op.id, date)
    if (!duty.length) continue
    for (let i = 0; i < count; i++) {
      const time = minToTime(8 * 60 + 30 + 30 * Math.floor(rand() * 17))
      const from = rand() < 0.7 ? pick(stations) : pick(spots).id
      let to = pick(spots).id
      if (to === from) to = 'p-lighthouse'
      const t = rand() < 0.08 ? 't-1' : tourists[1 + Math.floor(rand() * 11)].id
      const cancelled = rand() < 0.05
      mk({
        date, time, from, to,
        pax: rand() < 0.5 ? 2 : 1 + Math.floor(rand() * 4),
        touristId: t,
        status: cancelled ? 'cancelled' : 'completed',
        driverId: cancelled ? null : pick(duty).id,
        trip: cancelled ? null : 'done',
        pay: pick(['card', 'card', 'paypay', 'onsite'] as const),
        created: addDays(new Date(`${date}T09:00:00`), -3),
      })
    }
  }

  // --- 佐藤 美咲 (観光客ペルソナ) の履歴 ---
  const h1 = dayStr(-12)
  const h2 = dayStr(-27)
  const hist = [h1, h2].map((date, i) =>
    mk({ date, time: i ? '11:00' : '09:30', from: 'p-ohara-st', to: i ? 'p-ebiya' : 'p-lighthouse', pax: 2, touristId: 't-1', status: 'completed', driverId: i ? 'd-2' : 'd-1', trip: 'done', pay: 'card', created: addDays(new Date(`${date}T09:00:00`), -5) }),
  )
  void hist
  mk({ date: dayStr(-5), time: '13:00', from: 'p-taito-st', to: 'p-sotobo', pax: 3, touristId: 't-1', status: 'cancelled', pay: 'card' })

  // --- 今日 ---
  const t0 = dayStr(0)
  mk({ date: t0, time: '09:00', from: 'p-ohara-st', to: 'p-asaichi', pax: 2, touristId: 't-5', status: 'completed', driverId: 'd-4', trip: 'done', pay: 'paypay', created: addDays(today, -4) })
  mk({ date: t0, time: '10:30', from: 'p-taito-st', to: 'p-sotobo', pax: 1, touristId: 't-9', status: 'approved', driverId: 'd-2', trip: 'riding', pay: 'card', created: addDays(today, -3) })
  mk({ date: t0, time: '12:00', from: 'p-ohara-st', to: 'p-lighthouse', pax: 2, touristId: 't-3', status: 'approved', driverId: 'd-1', trip: 'assigned', pay: 'card', created: addDays(today, -3), note: '大きめのスーツケースが1つあります。' })
  mk({ date: t0, time: '14:00', from: 'p-kuni-st', to: 'p-tokoro', pax: 2, touristId: 't-6', status: 'approved', driverId: null, trip: null, pay: 'paypay', created: addDays(today, -1) })
  mk({ date: t0, time: '15:30', from: 'p-ohara-st', to: 'p-ohara-beach', pax: 3, touristId: 't-10', status: 'requested', pay: 'card', created: new Date() })

  // --- 明日以降 ---
  const open = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => !closed(dayStr(n)))
  const dA = dayStr(open[0])
  const dB = dayStr(open[1])
  const dC = dayStr(open[2])

  // 明日: 10時台に供給を上回る予約 → ドライバー不足アラート
  const dutyA = onDutyDrivers(drivers, op.id, dA)
  const slots10 = ['10:00', '10:00', '10:30', '10:30', '10:00', '10:30']
  for (let i = 0; i <= dutyA.length && i < slots10.length; i++) {
    const to = ['p-lighthouse', 'p-asaichi', 'p-kaiyuji', 'p-ebiya', 'p-ohara-beach', 'p-tokoro'][i]
    mk({
      date: dA, time: slots10[i], from: i % 2 ? 'p-ohara-st' : 'p-kuni-st', to,
      pax: 2, touristId: tourists[2 + i].id, status: i < 3 ? 'approved' : 'requested',
      driverId: null, pay: i % 2 ? 'paypay' : 'card', created: addDays(today, -1),
    })
  }
  mk({ date: dA, time: '14:30', from: 'p-ohara-st', to: 'p-sotobo', pax: 2, touristId: 't-11', status: 'requested', pay: 'card', created: new Date() })

  // 明後日の14:00台は満席 (空き枠なし状態のデモ)
  const dutyB = onDutyDrivers(drivers, op.id, dB)
  dutyB.forEach((d, i) =>
    mk({
      date: dB, time: i % 2 ? '14:30' : '14:00', from: 'p-ohara-st', to: pick(['p-lighthouse', 'p-kaiyuji', 'p-asaichi']),
      pax: 2, touristId: tourists[3 + i].id, status: 'approved', driverId: d.id, trip: 'assigned', pay: 'card', created: addDays(today, -2),
    }),
  )
  mk({ date: dB, time: '09:30', from: 'p-kuni-st', to: 'p-takahide', pax: 4, touristId: 't-12', status: 'approved', driverId: null, pay: 'card', created: addDays(today, -1) })

  // 佐藤 美咲の予約 (今後)
  const dutyC = onDutyDrivers(drivers, op.id, dC)
  mk({ date: dC, time: '10:30', from: 'p-ohara-st', to: 'p-asaichi', pax: 2, touristId: 't-1', status: 'approved', driverId: (dutyC.find((d) => d.id === 'd-2') ?? dutyC[0]).id, trip: 'assigned', pay: 'card', created: addDays(today, -1), note: 'お昼は海鮮丼が食べたいです。' })
  mk({ date: dayStr(open[3]), time: '13:00', from: 'p-ohara-st', to: 'p-tokoro', pax: 2, touristId: 't-1', status: 'requested', pay: 'paypay', created: new Date() })

  // 補助: 実運用っぽい分布のため、さらに先の予約を少量
  for (const n of open.slice(3, 7)) {
    const date = dayStr(n)
    const duty = onDutyDrivers(drivers, op.id, date)
    for (let i = 0; i < 2; i++) {
      mk({
        date, time: pick(['09:30', '11:00', '12:30', '15:00']), from: pick(stations), to: pick(spots).id,
        pax: 2, touristId: pick(tourists.slice(1)).id, status: 'approved',
        driverId: i === 0 && duty[0] ? duty[0].id : null, trip: i === 0 && duty[0] ? 'assigned' : null, pay: 'card', created: addDays(today, -1),
      })
    }
  }
  // 同じ予約が重複しないよう、同一ドライバーの同時刻衝突を解消
  const seen = new Set<string>()
  for (const b of bookings) {
    if (!b.driverId) continue
    const key = `${b.driverId}|${b.date}|${Math.floor(timeToMin(b.time) / 60)}`
    if (seen.has(key) && b.status === "approved" && b.tripStatus !== "done") {
      b.driverId = null
      b.tripStatus = null
    }
    seen.add(key)
  }

  // --- 募集 / 応募 ---
  const jobs: Job[] = []
  const applications: Application[] = []
  const unassigned = bookings.filter((b) => b.status === 'approved' && !b.driverId && b.date >= dayStr(0))
  unassigned.slice(0, 5).forEach((b, i) => {
    const from = pmap[b.pickupId]
    const to = pmap[b.destinationId]
    jobs.push({
      id: `job-${i + 1}`,
      operatorId: op.id,
      bookingId: b.id,
      title: `${from.name} → ${to.name}`,
      pay: driverReward(b.fare, op.driverRewardRate),
      note: i === 0 ? '午前の便です。観光案内ができる方歓迎。' : '',
      status: 'open',
      createdAt: addDays(today, -1).toISOString(),
    })
  })
  if (jobs[0]) {
    applications.push({ id: 'app-1', jobId: jobs[0].id, driverId: 'd-2', status: 'applied', message: '午前中なら対応できます。', createdAt: addDays(today, -1).toISOString() })
    applications.push({ id: 'app-2', jobId: jobs[0].id, driverId: 'd-4', status: 'applied', message: 'よろしくお願いします。', createdAt: new Date().toISOString() })
  }
  if (jobs[1]) applications.push({ id: 'app-3', jobId: jobs[1].id, driverId: 'd-6', status: 'applied', message: '', createdAt: new Date().toISOString() })

  return {
    version: DB_VERSION,
    areas,
    places,
    operators,
    tourists,
    drivers: drivers.map((d) => ({ ...d })),
    bookings,
    jobs,
    applications,
    session: { role: 'tourist', touristId: 't-1', operatorId: 'op-1', driverId: 'd-1' },
    simulatePaymentError: false,
  }
}

void addMinutes
