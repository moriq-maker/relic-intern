import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search } from 'lucide-react'
import { Input, Select } from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { EmptyState, PageHeader } from '@/components/common/misc'
import { BookingBadge } from '@/components/common/status'
import { Badge } from '@/components/ui/badge'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/toast'
import { formatDate, todayISO, yen } from '@/lib/format'
import { PAYMENT_LABEL } from '@/lib/domain'
import { cn } from '@/lib/utils'
import { AssignDialog, routeText, useOp } from './helpers'
import type { Booking } from '@/types'

const TABS = [
  ['all', 'すべて'],
  ['requested', '承認待ち'],
  ['unassigned', '未割当'],
  ['upcoming', '予定'],
  ['done', '完了'],
  ['cancelled', 'キャンセル'],
] as const

export default function Bookings() {
  const { bookings, place, tourist, driver } = useOp()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const tab = params.get('status') ?? 'all'
  const [q, setQ] = useState('')
  const [range, setRange] = useState<'all' | 'today' | 'week'>('all')
  const [assign, setAssign] = useState<Booking | null>(null)
  const today = todayISO()

  const list = useMemo(() => {
    const f = bookings.filter((b) => {
      if (tab === 'requested' && b.status !== 'requested') return false
      if (tab === 'unassigned' && !(b.status === 'approved' && !b.driverId && b.date >= today)) return false
      if (tab === 'upcoming' && !(b.status === 'approved' && b.date >= today && b.tripStatus !== 'done')) return false
      if (tab === 'done' && b.status !== 'completed') return false
      if (tab === 'cancelled' && b.status !== 'cancelled' && b.status !== 'rejected') return false
      if (range === 'today' && b.date !== today) return false
      if (range === 'week' && !(b.date >= today && b.date <= new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10))) return false
      if (q) {
        const t = tourist(b.touristId)
        if (![b.code, t?.name ?? '', place(b.pickupId).name, place(b.destinationId).name].join(' ').includes(q)) return false
      }
      return true
    })
    const key = (b: Booking) => b.date + b.time
    const upcoming = f.filter((b) => b.date >= today).sort((a, b) => key(a).localeCompare(key(b)))
    const past = f.filter((b) => b.date < today).sort((a, b) => key(b).localeCompare(key(a)))
    return [...upcoming, ...past]
  }, [bookings, tab, q, range, today, place, tourist])

  const count = (k: string) =>
    bookings.filter((b) => (k === 'requested' ? b.status === 'requested' : k === 'unassigned' ? b.status === 'approved' && !b.driverId && b.date >= today : false)).length

  return (
    <div>
      <PageHeader title="予約管理" description="観光客からの予約を確認し、承認・配車を行います。" />
      <div className="mb-4 flex flex-wrap gap-1.5">
        {TABS.map(([k, label]) => (
          <button key={k} onClick={() => setParams(k === 'all' ? {} : { status: k })} className={cn('rounded-full border px-3.5 py-1.5 text-sm', tab === k ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted')}>
            {label}{(k === 'requested' || k === 'unassigned') && count(k) > 0 && <span className={cn('ml-1.5 rounded-full px-1.5 text-xs font-bold', tab === k ? 'bg-white/25' : 'bg-accent text-accent-foreground')}>{count(k)}</span>}
          </button>
        ))}
      </div>
      <div className="mb-3 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1 sm:max-w-sm"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input className="pl-9" placeholder="予約番号・お客様名・場所で検索" value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <Select value={range} onChange={(e) => setRange(e.target.value as typeof range)} className="sm:w-40" aria-label="期間"><option value="all">全期間</option><option value="today">本日</option><option value="week">今後7日間</option></Select>
      </div>
      <div className="rounded-lg border bg-card">
        {list.length === 0 ? <EmptyState title="該当する予約はありません" description="条件を変更してください。" /> : (
          <Table>
            <THead><TR><TH>乗車日時</TH><TH>予約番号</TH><TH>お客様</TH><TH>ルート</TH><TH>人数</TH><TH>運賃</TH><TH>ドライバー</TH><TH>状況</TH><TH className="text-right">操作</TH></TR></THead>
            <TBody>
              {list.slice(0, 60).map((b) => (
                <TR key={b.id} className="hover:bg-muted/40">
                  <TD className="whitespace-nowrap font-medium tabular-nums">{formatDate(b.date)} {b.time}</TD>
                  <TD className="whitespace-nowrap text-xs text-muted-foreground"><Link to={`/operator/bookings/${b.id}`} className="underline-offset-2 hover:underline">{b.code}</Link></TD>
                  <TD className="whitespace-nowrap">{tourist(b.touristId)?.name}</TD>
                  <TD className="min-w-48">{routeText(place, b)}{b.legLabel && <p className="text-[11px] text-primary">{b.legLabel}{b.groupId ? '（セット予約）' : ''}</p>}</TD>
                  <TD>{b.passengers}</TD>
                  <TD className="whitespace-nowrap tabular-nums">{yen(b.fare)}<p className="text-[11px] text-muted-foreground">{PAYMENT_LABEL[b.paymentMethod]}</p></TD>
                  <TD className="whitespace-nowrap">{driver(b.driverId)?.name ?? (b.status === 'approved' ? <Badge tone="amber">未割当</Badge> : '—')}</TD>
                  <TD><BookingBadge booking={b} /></TD>
                  <TD className="whitespace-nowrap text-right">
                    {b.status === 'requested' && <Button size="sm" onClick={async () => { await api.approveBooking(b.id); toast('予約を承認しました') }}>承認</Button>}
                    {b.status === 'approved' && !b.driverId && <Button size="sm" variant="outline" onClick={() => setAssign(b)}>配車</Button>}
                    {!(b.status === 'requested' || (b.status === 'approved' && !b.driverId)) && <Button asChild size="sm" variant="ghost"><Link to={`/operator/bookings/${b.id}`}>詳細</Link></Button>}
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        )}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">{list.length}件{list.length > 60 && '（先頭60件を表示）'}</p>
      <AssignDialog booking={assign} open={!!assign} onOpenChange={(v) => !v && setAssign(null)} />
    </div>
  )
}
