import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle } from 'lucide-react'
import { useDb } from '@/services/db'
import { api, ApiError } from '@/services/api'
import type { Booking, Driver } from '@/types'
import { driverConflict, driverReward, onDutyDrivers, shortageAlerts } from '@/lib/domain'
import { formatShort, timeToMin, weekdayOf } from '@/lib/format'
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { Input, Field, Textarea } from '@/components/ui/form'
import { useToast } from '@/components/ui/toast'
import { cn } from '@/lib/utils'
import { yen } from '@/lib/format'

export function useOp() {
  const db = useDb()
  return useMemo(() => {
    const operator = db.operators.find((o) => o.id === db.session.operatorId)!
    const bookings = db.bookings.filter((b) => b.operatorId === operator.id)
    const drivers = db.drivers.filter((d) => d.operatorId === operator.id && d.status !== 'draft')
    const jobs = db.jobs.filter((j) => j.operatorId === operator.id)
    const jobIds = new Set(jobs.map((j) => j.id))
    const applications = db.applications.filter((a) => jobIds.has(a.jobId))
    const place = (id: string) => db.places.find((p) => p.id === id)!
    const tourist = (id: string) => db.tourists.find((t) => t.id === id)
    const driver = (id: string | null) => (id ? db.drivers.find((d) => d.id === id) : undefined)
    const alerts = shortageAlerts(db, operator.id, 7)
    return { db, operator, bookings, drivers, jobs, applications, place, tourist, driver, alerts }
  }, [db])
}

export const routeText = (place: (id: string) => { name: string }, b: Booking) => `${place(b.pickupId).name} → ${place(b.destinationId).name}`

export function DriverName({ d }: { d?: Driver }) {
  return d ? <span>{d.name}</span> : <span className="text-muted-foreground">未割当</span>
}

/** ドライバー割り当てダイアログ */
export function AssignDialog({ booking, open, onOpenChange }: { booking: Booking | null; open: boolean; onOpenChange: (v: boolean) => void }) {
  const { db, operator, drivers } = useOp()
  const toast = useToast()
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState('')
  if (!booking) return null
  const duty = new Set(onDutyDrivers(db.drivers, operator.id, booking.date).map((d) => d.id))
  const list = drivers
    .filter((d) => d.status === 'approved')
    .map((d) => {
      const conflict = driverConflict(db.bookings, d.id, booking.date, booking.time, booking.id)
      const offDuty = !duty.has(d.id)
      const small = d.capacity < booking.passengers
      const outOfShift = timeToMin(booking.time) < timeToMin(d.shiftStart) || timeToMin(booking.time) > timeToMin(d.shiftEnd)
      const ok = !conflict && !offDuty && !small && !outOfShift
      return { d, conflict, offDuty, small, outOfShift, ok }
    })
    .sort((a, b) => Number(b.ok) - Number(a.ok) || b.d.rating - a.d.rating)

  const assign = async (id: string) => {
    setBusy(id)
    setError('')
    try {
      await api.assignDriver(booking.id, id)
      toast('ドライバーを割り当てました')
      onOpenChange(false)
    } catch (e) {
      setError((e as ApiError).message)
    }
    setBusy(null)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); setError('') }}>
      <DialogContent title="ドライバーを割り当て" description={`${formatShort(booking.date)} ${booking.time}・${booking.passengers}名`}>
        {error && <Alert tone="error" className="mb-3">{error}</Alert>}
        <ul className="divide-y">
          {list.map(({ d, conflict, offDuty, small, outOfShift, ok }) => (
            <li key={d.id} className="flex items-center gap-3 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft text-sm font-bold text-primary">{d.name.slice(0, 1)}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{d.name} <span className="text-xs font-normal text-muted-foreground">{d.vehicleName}・{d.capacity}名乗り</span></p>
                <p className="mt-0.5 flex flex-wrap gap-1">
                  {ok && <Badge tone="green">割り当て可</Badge>}
                  {conflict && <Badge tone="red">{conflict.time}に別の送迎</Badge>}
                  {offDuty && <Badge tone="amber">この曜日は稼働外</Badge>}
                  {!offDuty && outOfShift && <Badge tone="amber">稼働時間外</Badge>}
                  {small && <Badge tone="red">定員不足</Badge>}
                </p>
              </div>
              <Button size="sm" variant={ok ? 'default' : 'outline'} loading={busy === d.id} onClick={() => assign(d.id)}>割り当て</Button>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs text-muted-foreground">稼働外のドライバーも、事業者の判断で割り当てできます。</p>
      </DialogContent>
    </Dialog>
  )
}

/** 募集作成ダイアログ */
export function JobDialog({ booking, open, onOpenChange }: { booking: Booking | null; open: boolean; onOpenChange: (v: boolean) => void }) {
  const { operator, place } = useOp()
  const toast = useToast()
  const [pay, setPay] = useState<string>('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  if (!booking) return null
  const suggested = driverReward(booking.fare, operator.driverRewardRate)
  const submit = async () => {
    setBusy(true)
    setError('')
    try {
      await api.createJob(booking.id, Number(pay || suggested), note)
      toast('ドライバーの募集を開始しました')
      onOpenChange(false)
      setNote('')
      setPay('')
    } catch (e) {
      setError((e as ApiError).message)
    }
    setBusy(false)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title="ドライバーを募集する" description={`${formatShort(booking.date)} ${booking.time}　${routeText(place, booking)}`}>
        <div className="space-y-4">
          {error && <Alert tone="error">{error}</Alert>}
          <Field label="報酬（円）" hint={`運賃 ${yen(booking.fare)} × 報酬率 ${Math.round(operator.driverRewardRate * 100)}% = ${yen(suggested)} が目安です`}>
            <Input type="number" inputMode="numeric" value={pay} onChange={(e) => setPay(e.target.value)} placeholder={String(suggested)} />
          </Field>
          <Field label="ドライバーへのメッセージ（任意）"><Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="例：観光案内ができる方歓迎" /></Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>キャンセル</Button>
          <Button loading={busy} onClick={submit}>募集を開始</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function ShortageBanner({ compact }: { compact?: boolean }) {
  const { alerts } = useOp()
  if (!alerts.length) return null
  const first = alerts.slice(0, compact ? 1 : 3)
  return (
    <div className="rounded-lg border border-amber-300 bg-warning px-4 py-3 text-warning-foreground">
      <p className="flex items-center gap-2 text-sm font-bold"><AlertTriangle className="h-4 w-4" />ドライバー不足の見込み（{alerts.length}件の時間帯）</p>
      <ul className="mt-1.5 space-y-0.5 text-sm">
        {first.map((a) => (
          <li key={a.date + a.hour}>{formatShort(a.date)} {a.hour}時台：予約 {a.demand}件 に対し、稼働可能なドライバーは {a.supply}名</li>
        ))}
      </ul>
      <Link to="/operator/dispatch" className="mt-2 inline-block text-sm font-bold underline">配車ボードで対応する</Link>
    </div>
  )
}

export function dayClosed(areas: { closedWeekdays: number[] }[], date: string) {
  return areas.every((a) => a.closedWeekdays.includes(weekdayOf(date)))
}

export const cx = cn
