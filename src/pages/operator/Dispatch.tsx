import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Megaphone, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PageHeader } from '@/components/common/misc'
import { hourlyLoad, isActiveBooking, onDutyDrivers } from '@/lib/domain'
import { addDays, formatShort, timeToMin, toISODate, weekdayOf } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Booking } from '@/types'
import { AssignDialog, JobDialog, routeText, useOp } from './helpers'

const START = 8 * 60
const SPAN = 10 * 60

export default function Dispatch() {
  const { db, operator, bookings, drivers, place, tourist, jobs } = useOp()
  const [offset, setOffset] = useState(0)
  const [assign, setAssign] = useState<Booking | null>(null)
  const [job, setJob] = useState<Booking | null>(null)
  const date = toISODate(addDays(new Date(), offset))
  const closed = db.areas.filter((a) => a.operatorId === operator.id).every((a) => a.closedWeekdays.includes(weekdayOf(date)))
  const day = bookings.filter((b) => b.date === date && isActiveBooking(b)).sort((a, b) => a.time.localeCompare(b.time))
  const pending = day.filter((b) => b.status === 'approved' && !b.driverId)
  const requested = day.filter((b) => b.status === 'requested')
  const load = hourlyLoad(db, operator.id, date)
  const duty = new Set(onDutyDrivers(db.drivers, operator.id, date).map((d) => d.id))
  const approved = drivers.filter((d) => d.status === 'approved')

  return (
    <div>
      <PageHeader title="配車ボード" description="1日の送迎とドライバーの稼働を見ながら、配車を行います。" />
      <div className="mb-4 flex gap-1.5 overflow-x-auto pb-1">
        {Array.from({ length: 8 }, (_, i) => {
          const d = toISODate(addDays(new Date(), i))
          const n = bookings.filter((b) => b.date === d && b.status === 'approved' && !b.driverId).length
          return (
            <button key={d} onClick={() => setOffset(i)} className={cn('relative shrink-0 rounded-lg border px-4 py-2 text-sm', offset === i ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted')}>
              {i === 0 ? '本日' : i === 1 ? '明日' : formatShort(d)}
              {n > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold text-accent-foreground">{n}</span>}
            </button>
          )
        })}
      </div>

      {closed && <p className="mb-4 rounded-lg bg-muted px-4 py-3 text-sm">この日は運休日です。</p>}

      <section className="mb-5 rounded-lg border bg-card p-4">
        <h2 className="mb-2 text-sm font-bold">時間帯ごとの需要と稼働可能ドライバー</h2>
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
          {load.map((l) => {
            const short = l.demand > l.supply
            return (
              <div key={l.hour} className={cn('rounded-md border px-2 py-1.5 text-center', short ? 'border-red-300 bg-red-50' : 'bg-background')}>
                <p className="text-[11px] text-muted-foreground">{l.hour}時</p>
                <p className={cn('text-sm font-bold tabular-nums', short && 'text-destructive')}>{l.demand}<span className="font-normal text-muted-foreground"> / {l.supply}</span></p>
                {short && <AlertTriangle className="mx-auto h-3 w-3 text-destructive" />}
              </div>
            )
          })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground">予約件数 / 稼働可能ドライバー数。赤は予約が稼働可能数を上回る時間帯です。</p>
      </section>

      <div className="grid gap-5 xl:grid-cols-[360px_1fr]">
        <section>
          <h2 className="mb-2 font-bold">配車待ち <Badge tone={pending.length ? 'amber' : 'neutral'}>{pending.length}件</Badge></h2>
          <ul className="space-y-2">
            {pending.map((b) => {
              const posted = jobs.find((j) => j.bookingId === b.id && j.status === 'open')
              return (
                <li key={b.id} className="rounded-lg border bg-card p-3">
                  <div className="flex items-baseline justify-between"><p className="font-bold tabular-nums">{b.time}</p><p className="text-xs text-muted-foreground">{b.passengers}名・{tourist(b.touristId)?.name}</p></div>
                  <p className="mt-0.5 text-sm">{routeText(place, b)}</p>
                  <div className="mt-2 flex gap-2">
                    <Button size="sm" onClick={() => setAssign(b)}><UserPlus className="h-3.5 w-3.5" />割り当て</Button>
                    {posted ? <Badge tone="blue" className="self-center">募集中</Badge> : <Button size="sm" variant="outline" onClick={() => setJob(b)}><Megaphone className="h-3.5 w-3.5" />募集する</Button>}
                  </div>
                </li>
              )
            })}
            {pending.length === 0 && <li className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">配車待ちの送迎はありません。</li>}
          </ul>
          {requested.length > 0 && (
            <div className="mt-4 rounded-lg bg-muted p-3 text-sm">承認待ちの予約が {requested.length}件 あります。<Link to="/operator/bookings?status=requested" className="ml-1 font-bold text-primary underline">承認する</Link></div>
          )}
        </section>

        <section className="min-w-0">
          <h2 className="mb-2 font-bold">ドライバー別の予定</h2>
          <div className="overflow-x-auto rounded-lg border bg-card">
            <div className="min-w-[640px]">
              <div className="flex border-b bg-muted/50 text-[11px] text-muted-foreground">
                <div className="w-36 shrink-0 px-3 py-2">ドライバー</div>
                <div className="relative h-8 flex-1">{Array.from({ length: 10 }, (_, i) => <span key={i} className="absolute top-2" style={{ left: `${(i / 10) * 100}%` }}>{8 + i}</span>)}</div>
              </div>
              {approved.map((d) => {
                const mine = day.filter((b) => b.driverId === d.id)
                const on = duty.has(d.id)
                return (
                  <div key={d.id} className="flex border-b last:border-0">
                    <div className="w-36 shrink-0 px-3 py-3"><p className="text-sm font-medium">{d.name}</p><p className="text-[11px] text-muted-foreground">{on ? `${d.shiftStart}-${d.shiftEnd}` : '稼働外'}・{d.capacity}名</p></div>
                    <div className={cn('relative h-14 flex-1', !on && 'bg-[repeating-linear-gradient(135deg,transparent,transparent_6px,hsl(var(--muted))_6px,hsl(var(--muted))_12px)]')}>
                      {Array.from({ length: 9 }, (_, i) => <span key={i} className="absolute inset-y-0 w-px bg-border/60" style={{ left: `${((i + 1) / 10) * 100}%` }} />)}
                      {on && <span className="absolute inset-y-2 rounded bg-primary-soft/60" style={{ left: `${((timeToMin(d.shiftStart) - START) / SPAN) * 100}%`, width: `${((timeToMin(d.shiftEnd) - timeToMin(d.shiftStart)) / SPAN) * 100}%` }} />}
                      {mine.map((b) => (
                        <Link key={b.id} to={`/operator/bookings/${b.id}`} title={routeText(place, b)} className="absolute inset-y-2 overflow-hidden rounded bg-primary px-1.5 py-0.5 text-[11px] leading-tight text-primary-foreground hover:bg-primary/85" style={{ left: `${((timeToMin(b.time) - START) / SPAN) * 100}%`, width: '9.6%' }}>
                          <b>{b.time}</b><br /><span className="whitespace-nowrap">{place(b.destinationId).name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      </div>
      <AssignDialog booking={assign} open={!!assign} onOpenChange={(v) => !v && setAssign(null)} />
      <JobDialog booking={job} open={!!job} onOpenChange={(v) => !v && setJob(null)} />
    </div>
  )
}
