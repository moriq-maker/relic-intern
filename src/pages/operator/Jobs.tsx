import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { EmptyState, PageHeader } from '@/components/common/misc'
import { JobStatusBadge } from '@/components/common/status'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/toast'
import { formatDate, todayISO, yen } from '@/lib/format'
import type { Booking } from '@/types'
import { JobDialog, routeText, useOp } from './helpers'

export default function Jobs() {
  const { bookings, jobs, applications, place } = useOp()
  const toast = useToast()
  const [pick, setPick] = useState(false)
  const [target, setTarget] = useState<Booking | null>(null)
  const today = todayISO()
  const candidates = bookings.filter((b) => b.status === 'approved' && !b.driverId && b.date >= today && !jobs.some((j) => j.bookingId === b.id && j.status === 'open')).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const sorted = [...jobs].sort((a, b) => b.createdAt.localeCompare(a.createdAt))

  return (
    <div>
      <PageHeader title="募集管理" description="ドライバーが見つからない送迎を募集します。応募は「応募・審査」で確認します。" actions={<Button onClick={() => setPick(true)}><Plus className="h-4 w-4" />募集を作成</Button>} />
      <div className="rounded-lg border bg-card">
        {sorted.length === 0 ? <EmptyState title="募集はまだありません" description="未割当の送迎から募集を作成できます。" /> : (
          <Table>
            <THead><TR><TH>送迎</TH><TH>乗車日時</TH><TH>報酬</TH><TH>応募</TH><TH>状況</TH><TH /></TR></THead>
            <TBody>
              {sorted.map((j) => {
                const b = bookings.find((x) => x.id === j.bookingId)
                const apps = applications.filter((a) => a.jobId === j.id)
                return (
                  <TR key={j.id} className="hover:bg-muted/40">
                    <TD>{b ? <Link className="hover:underline" to={`/operator/bookings/${b.id}`}>{routeText(place, b)}</Link> : j.title}{j.note && <p className="text-xs text-muted-foreground">{j.note}</p>}</TD>
                    <TD className="whitespace-nowrap">{b && `${formatDate(b.date)} ${b.time}`}</TD>
                    <TD className="tabular-nums">{yen(j.pay)}</TD>
                    <TD>{apps.filter((a) => a.status === 'applied' || a.status === 'accepted').length}名{apps.some((a) => a.status === 'applied') && <Link to="/operator/applications" className="ml-2 text-xs font-bold text-primary underline">確認</Link>}</TD>
                    <TD><JobStatusBadge status={j.status} /></TD>
                    <TD className="text-right">{j.status === 'open' && <Button size="sm" variant="outline" onClick={async () => { await api.closeJob(j.id); toast('募集を終了しました') }}>募集を終了</Button>}</TD>
                  </TR>
                )
              })}
            </TBody>
          </Table>
        )}
      </div>

      <Dialog open={pick} onOpenChange={setPick}>
        <DialogContent title="募集する送迎を選ぶ" description="ドライバーが未割当の、承認済み予約です。">
          {candidates.length === 0 ? <p className="py-6 text-center text-sm text-muted-foreground">募集できる送迎はありません。</p> : (
            <ul className="divide-y">
              {candidates.map((b) => (
                <li key={b.id} className="flex items-center gap-3 py-3">
                  <div className="min-w-0 flex-1"><p className="text-sm font-medium">{formatDate(b.date)} {b.time}・{b.passengers}名</p><p className="truncate text-xs text-muted-foreground">{routeText(place, b)}</p></div>
                  <Button size="sm" onClick={() => { setPick(false); setTarget(b) }}>選択</Button>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
      <JobDialog booking={target} open={!!target} onOpenChange={(v) => !v && setTarget(null)} />
    </div>
  )
}
