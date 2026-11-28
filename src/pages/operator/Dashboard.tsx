import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { CalendarClock, Car, ClipboardCheck, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/form'
import { PageHeader, Stat } from '@/components/common/misc'
import { BookingBadge } from '@/components/common/status'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { hourlyLoad, platformFee, isActiveBooking } from '@/lib/domain'
import { addDays, formatShort, monthKey, toISODate, todayISO, yen } from '@/lib/format'
import { AssignDialog, ShortageBanner, useOp, routeText } from './helpers'
import type { Booking } from '@/types'

export default function Dashboard() {
  const { db, operator, bookings, drivers, place, tourist, driver, alerts } = useOp()
  const [assign, setAssign] = useState<Booking | null>(null)
  const [loadDay, setLoadDay] = useState(0)
  const today = todayISO()
  const todays = bookings.filter((b) => b.date === today && b.status !== 'cancelled' && b.status !== 'rejected').sort((a, b) => a.time.localeCompare(b.time))
  const remaining = todays.filter((b) => b.tripStatus !== 'done' && b.status !== 'completed')
  const pending = bookings.filter((b) => b.status === 'requested')
  const unassigned = bookings.filter((b) => b.status === 'approved' && !b.driverId && b.date >= today)
  const working = drivers.filter((d) => d.status === 'approved' && d.online).length
  const month = monthKey(today)
  const monthDone = bookings.filter((b) => monthKey(b.date) === month && b.status === 'completed')
  const monthSales = monthDone.reduce((s, b) => s + b.fare, 0)
  const monthFee = monthDone.reduce((s, b) => s + platformFee(b.fare, operator.feeRate), 0)

  const series = useMemo(
    () => Array.from({ length: 14 }, (_, i) => {
      const date = toISODate(addDays(new Date(), i - 6))
      return { date: formatShort(date).replace(/\(.\)/, ''), 予約: bookings.filter((b) => b.date === date && b.status !== 'cancelled' && b.status !== 'rejected').length, isFuture: date > today }
    }),
    [bookings, today],
  )
  const load = useMemo(
    () => hourlyLoad(db, operator.id, toISODate(addDays(new Date(), loadDay))).map((l) => ({ name: `${l.hour}時`, 予約: l.demand, 稼働可能ドライバー: l.supply })),
    [db, operator.id, loadDay],
  )

  return (
    <div>
      <PageHeader title="ダッシュボード" description={`${operator.name} ／ ${formatShort(today)}`} />
      <div className="space-y-4">
        <ShortageBanner />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <Stat label="本日の予約件数" value={`${todays.length}件`} sub={`承認待ち ${pending.length}件（全日程）`} />
          <Stat label="本日の送迎予定（残り）" value={`${remaining.length}件`} sub={`ドライバー未割当 ${remaining.filter((b) => !b.driverId).length}件`} />
          <Stat label="稼働中のドライバー" value={`${working}名`} sub={`登録 ${drivers.filter((d) => d.status === 'approved').length}名`} />
          <Stat label="今月の売上（運賃）" value={yen(monthSales)} sub={`システム手数料 ${yen(monthFee)}`} />
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          <section className="rounded-lg border bg-card p-4 xl:col-span-2">
            <div className="mb-2 flex items-center justify-between"><h2 className="font-bold">予約件数の推移（前後1週間）</h2></div>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series} margin={{ left: -20, right: 4, top: 8 }}>
                  <CartesianGrid vertical={false} stroke="#e6e2d8" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={11} interval={1} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                  <Tooltip cursor={{ fill: '#f3f1ea' }} />
                  <Bar dataKey="予約" fill="#1f5c45" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>
          <section className="rounded-lg border bg-card p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h2 className="font-bold">需要と稼働可能数</h2>
              <Select value={loadDay} onChange={(e) => setLoadDay(Number(e.target.value))} className="h-8 w-28 text-xs" aria-label="表示日">
                {[0, 1, 2, 3, 4, 5, 6].map((i) => <option key={i} value={i}>{i === 0 ? '本日' : i === 1 ? '明日' : formatShort(toISODate(addDays(new Date(), i)))}</option>)}
              </Select>
            </div>
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={load} margin={{ left: -20, right: 4, top: 8 }}>
                  <CartesianGrid vertical={false} stroke="#e6e2d8" />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={10} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} />
                  <Tooltip cursor={{ fill: '#f3f1ea' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
                  <Bar dataKey="予約" fill="#d9822b" radius={[3, 3, 0, 0]} />
                  <Bar dataKey="稼働可能ドライバー" fill="#1f5c45" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            {alerts.length > 0 && <p className="mt-1 text-xs text-destructive">予約が稼働可能数を上回る時間帯があります（直近1週間で{alerts.length}件）</p>}
          </section>
        </div>

        <div className="grid gap-4 xl:grid-cols-3">
          <section className="rounded-lg border bg-card xl:col-span-2">
            <div className="flex items-center justify-between border-b px-4 py-3"><h2 className="font-bold">本日の送迎予定</h2><Link to="/operator/dispatch" className="text-sm font-medium text-primary">配車ボードへ</Link></div>
            {todays.length === 0 ? <p className="p-8 text-center text-sm text-muted-foreground">本日の送迎予定はありません。</p> : (
              <Table>
                <THead><TR><TH>時間</TH><TH>ルート</TH><TH>人数</TH><TH>ドライバー</TH><TH>状況</TH></TR></THead>
                <TBody>
                  {todays.map((b) => (
                    <TR key={b.id} className="hover:bg-muted/40">
                      <TD className="font-bold tabular-nums">{b.time}</TD>
                      <TD><Link to={`/operator/bookings/${b.id}`} className="hover:underline">{routeText(place, b)}</Link><p className="text-xs text-muted-foreground">{tourist(b.touristId)?.name}</p></TD>
                      <TD>{b.passengers}名</TD>
                      <TD>{b.driverId ? driver(b.driverId)?.name : b.status === 'approved' ? <Button size="sm" variant="outline" onClick={() => setAssign(b)}>割り当て</Button> : <span className="text-muted-foreground">—</span>}</TD>
                      <TD><BookingBadge booking={b} /></TD>
                    </TR>
                  ))}
                </TBody>
              </Table>
            )}
          </section>

          <section className="rounded-lg border bg-card">
            <div className="border-b px-4 py-3"><h2 className="font-bold">対応が必要なこと</h2></div>
            <ul className="divide-y text-sm">
              <li><Link to="/operator/bookings?status=requested" className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50"><ClipboardCheck className="h-4 w-4 text-primary" /><span className="flex-1">承認待ちの予約</span><b>{pending.length}件</b></Link></li>
              <li><Link to="/operator/dispatch" className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50"><Car className="h-4 w-4 text-primary" /><span className="flex-1">ドライバー未割当の送迎</span><b>{unassigned.length}件</b></Link></li>
              <li><Link to="/operator/applications" className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50"><CalendarClock className="h-4 w-4 text-primary" /><span className="flex-1">応募・登録の審査待ち</span><b>{db.applications.filter((a) => a.status === 'applied').length + drivers.filter((d) => d.status === 'pending').length}件</b></Link></li>
              <li><Link to="/operator/revenue" className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50"><Wallet className="h-4 w-4 text-primary" /><span className="flex-1">稼働中の送迎</span><b>{bookings.filter((b) => b.tripStatus && b.tripStatus !== 'assigned' && b.tripStatus !== 'done' && isActiveBooking(b)).length}件</b></Link></li>
            </ul>
          </section>
        </div>
      </div>
      <AssignDialog booking={assign} open={!!assign} onOpenChange={(v) => !v && setAssign(null)} />
    </div>
  )
}
