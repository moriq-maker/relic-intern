/**
 * 書き込み系 API (モック実装)。すべて Promise を返し、擬似的な遅延とエラーを持つ。
 * Supabase 接続時は、各関数の中身を supabase.from(...).insert/update や RPC に置き換える。
 */
import type { Application, Booking, Driver, Job, PaymentMethod, Role, TripStatus } from '@/types'
import { cancelFeeFor, driverConflict, driverReward, TRIP_STEPS } from '@/lib/domain'
import { getState, setState } from './db'

const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms))
const uid = (p: string) => `${p}-${Math.random().toString(36).slice(2, 8)}`

export class ApiError extends Error {
  constructor(message: string, public code: string) {
    super(message)
  }
}

export interface CreateBookingInput {
  areaId: string
  pickupId: string
  destinationId: string
  date: string
  time: string
  passengers: number
  fare: number
  note?: string
  paymentMethod: PaymentMethod
  legLabel?: string
}

export const api = {
  // ---- セッション (デモ用の権限切替) ----
  switchRole(role: Role, ids?: { touristId?: string; driverId?: string }) {
    setState((s) => ({ ...s, session: { ...s.session, role, ...ids } }))
  },
  setSimulatePaymentError(v: boolean) {
    setState((s) => ({ ...s, simulatePaymentError: v }))
  },

  // ---- 観光客 ----
  /** 送迎を1本以上まとめて予約する (往復・宿泊プランは複数本)。全件成功か全件失敗。 */
  async createBookings(inputs: CreateBookingInput[]): Promise<Booking[]> {
    await wait(900)
    const s = getState()
    if (s.simulatePaymentError && inputs.some((i) => i.paymentMethod !== 'onsite')) {
      throw new ApiError('お支払いを完了できませんでした。カード情報をご確認いただくか、別のお支払い方法をお試しください。', 'payment_failed')
    }
    const groupId = inputs.length > 1 ? uid('grp') : undefined
    const created: Booking[] = []
    for (const input of inputs) {
      const area = s.areas.find((a) => a.id === input.areaId)
      const operator = s.operators.find((o) => o.id === area?.operatorId)
      if (!area || !operator) throw new ApiError('エリア情報を取得できませんでした。', 'not_found')
      const dup = s.bookings.filter(
        (b) => b.operatorId === operator.id && b.date === input.date && b.time === input.time && (b.status === 'requested' || b.status === 'approved'),
      ).length + created.filter((c) => c.operatorId === operator.id && c.date === input.date && c.time === input.time).length
      const duty = s.drivers.filter((d) => d.operatorId === operator.id && d.status === 'approved').length
      if (dup >= duty) throw new ApiError(`申し訳ありません。${input.date.slice(5).replace('-', '/')} ${input.time} は直前に満席になりました。`, 'slot_full')
      created.push({
        id: uid('bk'),
        code: `IS-${Math.floor(100000 + Math.random() * 899999)}`,
        touristId: s.session.touristId,
        operatorId: operator.id,
        ...input,
        status: operator.autoApprove ? 'approved' : 'requested',
        driverId: null,
        tripStatus: null,
        paymentStatus: input.paymentMethod === 'onsite' ? 'unpaid' : 'paid',
        createdAt: new Date().toISOString(),
        groupId,
      })
    }
    setState((st) => ({ ...st, bookings: [...created, ...st.bookings] }))
    return created
  },

  async cancelBooking(id: string, reason: string) {
    await wait(600)
    const b = getState().bookings.find((x) => x.id === id)
    if (!b) throw new ApiError('予約が見つかりません。', 'not_found')
    const fee = cancelFeeFor(b)
    patchBooking(id, {
      status: 'cancelled',
      cancelFee: fee,
      cancelReason: reason,
      paymentStatus: b.paymentStatus === 'paid' ? 'refunded' : b.paymentStatus,
      driverId: null,
      tripStatus: null,
    })
    closeJobsOf(id)
  },

  // ---- 運行事業者 ----
  async approveBooking(id: string) {
    await wait(300)
    patchBooking(id, { status: 'approved' })
  },
  async rejectBooking(id: string, reason: string) {
    await wait(300)
    const b = getState().bookings.find((x) => x.id === id)
    patchBooking(id, { status: 'rejected', cancelReason: reason, paymentStatus: b?.paymentStatus === 'paid' ? 'refunded' : b?.paymentStatus, driverId: null, tripStatus: null })
    closeJobsOf(id)
  },
  async assignDriver(bookingId: string, driverId: string) {
    await wait(300)
    const s = getState()
    const b = s.bookings.find((x) => x.id === bookingId)
    if (!b) throw new ApiError('予約が見つかりません。', 'not_found')
    const conflict = driverConflict(s.bookings, driverId, b.date, b.time, b.id)
    if (conflict) throw new ApiError(`このドライバーは同じ時間帯に別の送迎（${conflict.time}〜）が入っています。`, 'conflict')
    patchBooking(bookingId, { driverId, tripStatus: 'assigned', status: b.status === 'requested' ? 'approved' : b.status })
    setState((st) => ({
      ...st,
      jobs: st.jobs.map((j) => (j.bookingId === bookingId && j.status === 'open' ? { ...j, status: 'filled' as const } : j)),
      applications: st.applications.map((a) => {
        const job = st.jobs.find((j) => j.id === a.jobId)
        if (job?.bookingId !== bookingId || a.status !== 'applied') return a
        return { ...a, status: a.driverId === driverId ? ('accepted' as const) : ('rejected' as const) }
      }),
    }))
  },
  async unassignDriver(bookingId: string) {
    await wait(250)
    patchBooking(bookingId, { driverId: null, tripStatus: null })
  },

  async createJob(bookingId: string, pay: number, note: string) {
    await wait(300)
    const s = getState()
    const b = s.bookings.find((x) => x.id === bookingId)
    if (!b) throw new ApiError('予約が見つかりません。', 'not_found')
    if (s.jobs.some((j) => j.bookingId === bookingId && j.status === 'open')) throw new ApiError('この送迎はすでに募集中です。', 'duplicate')
    const from = s.places.find((p) => p.id === b.pickupId)
    const to = s.places.find((p) => p.id === b.destinationId)
    const job: Job = { id: uid('job'), operatorId: b.operatorId, bookingId, title: `${from?.name} → ${to?.name}`, pay, note, status: 'open', createdAt: new Date().toISOString() }
    setState((st) => ({ ...st, jobs: [job, ...st.jobs] }))
    return job
  },
  async closeJob(jobId: string) {
    await wait(200)
    setState((st) => ({
      ...st,
      jobs: st.jobs.map((j) => (j.id === jobId ? { ...j, status: 'closed' as const } : j)),
      applications: st.applications.map((a) => (a.jobId === jobId && a.status === 'applied' ? { ...a, status: 'rejected' as const } : a)),
    }))
  },
  async updateJobPay(jobId: string, pay: number) {
    setState((st) => ({ ...st, jobs: st.jobs.map((j) => (j.id === jobId ? { ...j, pay } : j)) }))
  },

  async decideApplication(appId: string, accept: boolean) {
    await wait(300)
    const s = getState()
    const app = s.applications.find((a) => a.id === appId)
    const job = s.jobs.find((j) => j.id === app?.jobId)
    if (!app || !job) throw new ApiError('応募が見つかりません。', 'not_found')
    if (accept) {
      await api.assignDriver(job.bookingId, app.driverId)
    } else {
      setState((st) => ({ ...st, applications: st.applications.map((a) => (a.id === appId ? { ...a, status: 'rejected' as const } : a)) }))
    }
  },

  async reviewDriver(driverId: string, approve: boolean, note = '') {
    await wait(300)
    patchDriver(driverId, approve ? { status: 'approved', reviewNote: '' } : { status: 'rejected', reviewNote: note || '書類に不備があるため' })
  },
  async setDriverSuspended(driverId: string, suspended: boolean) {
    patchDriver(driverId, { status: suspended ? 'suspended' : 'approved', online: false })
  },

  async savePlace(id: string, patch: { pickupEnabled?: boolean }) {
    setState((st) => ({ ...st, places: st.places.map((p) => (p.id === id ? { ...p, ...patch } : p)) }))
  },
  async saveOperator(id: string, patch: Partial<{ autoApprove: boolean; driverRewardRate: number; phone: string; email: string; name: string }>) {
    await wait(300)
    setState((st) => ({ ...st, operators: st.operators.map((o) => (o.id === id ? { ...o, ...patch } : o)) }))
  },
  async saveArea(id: string, patch: { status?: 'active' | 'suspended'; serviceStart?: string; serviceEnd?: string; closedWeekdays?: number[] }) {
    setState((st) => ({ ...st, areas: st.areas.map((a) => (a.id === id ? { ...a, ...patch } : a)) }))
  },

  // ---- ドライバー ----
  async registerDriver(driverId: string, data: Pick<Driver, 'name' | 'age' | 'phone' | 'vehicleName' | 'plate' | 'capacity' | 'qualifications' | 'weekdays' | 'note'>) {
    await wait(700)
    patchDriver(driverId, { ...data, status: 'pending', registeredAt: new Date().toISOString().slice(0, 10) })
  },
  async setOnline(driverId: string, online: boolean) {
    patchDriver(driverId, { online })
  },
  async saveSchedule(driverId: string, weekdays: number[], shiftStart: string, shiftEnd: string) {
    await wait(300)
    patchDriver(driverId, { weekdays, shiftStart, shiftEnd })
  },
  async applyJob(jobId: string, driverId: string, message: string) {
    await wait(500)
    const s = getState()
    const job = s.jobs.find((j) => j.id === jobId)
    const b = s.bookings.find((x) => x.id === job?.bookingId)
    if (!job || job.status !== 'open' || !b) throw new ApiError('この募集は締め切られました。', 'closed')
    if (s.applications.some((a) => a.jobId === jobId && a.driverId === driverId && (a.status === 'applied' || a.status === 'accepted')))
      throw new ApiError('すでに応募済みです。', 'duplicate')
    const conflict = driverConflict(s.bookings, driverId, b.date, b.time, b.id)
    if (conflict) throw new ApiError(`同じ時間帯（${conflict.time}〜）に確定した送迎があるため応募できません。`, 'conflict')
    const app: Application = { id: uid('app'), jobId, driverId, status: 'applied', message, createdAt: new Date().toISOString() }
    setState((st) => ({ ...st, applications: [app, ...st.applications] }))
    const operator = s.operators.find((o) => o.id === job.operatorId)
    void operator
  },
  async withdrawApplication(appId: string) {
    await wait(300)
    setState((st) => ({ ...st, applications: st.applications.map((a) => (a.id === appId ? { ...a, status: 'withdrawn' as const } : a)) }))
  },
  /** 送迎ステータスを次の段階へ進める */
  async advanceTrip(bookingId: string) {
    await wait(350)
    const b = getState().bookings.find((x) => x.id === bookingId)
    if (!b?.tripStatus) throw new ApiError('配車が確定していません。', 'invalid')
    const idx = TRIP_STEPS.indexOf(b.tripStatus)
    const next: TripStatus | undefined = TRIP_STEPS[idx + 1]
    if (!next) return
    patchBooking(bookingId, next === 'done' ? { tripStatus: next, status: 'completed' } : { tripStatus: next })
  },
}

function patchBooking(id: string, patch: Partial<Booking>) {
  setState((s) => ({ ...s, bookings: s.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)) }))
}
function patchDriver(id: string, patch: Partial<Driver>) {
  setState((s) => ({ ...s, drivers: s.drivers.map((d) => (d.id === id ? { ...d, ...patch } : d)) }))
}
function closeJobsOf(bookingId: string) {
  setState((s) => ({
    ...s,
    jobs: s.jobs.map((j) => (j.bookingId === bookingId && j.status === 'open' ? { ...j, status: 'closed' as const } : j)),
    applications: s.applications.map((a) => {
      const j = s.jobs.find((x) => x.id === a.jobId)
      return j?.bookingId === bookingId && a.status === 'applied' ? { ...a, status: 'rejected' as const } : a
    }),
  }))
}

export { driverReward }
