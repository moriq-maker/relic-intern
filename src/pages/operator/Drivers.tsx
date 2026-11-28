import { useState } from 'react'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { PageHeader, KV, Stat } from '@/components/common/misc'
import { DriverStatusBadge } from '@/components/common/status'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/toast'
import { todayISO, formatDate } from '@/lib/format'
import { onDutyDrivers } from '@/lib/domain'
import type { Driver } from '@/types'
import { routeText, useOp } from './helpers'

const WD = ['日', '月', '火', '水', '木', '金', '土']

export default function Drivers() {
  const { db, operator, drivers, bookings, place } = useOp()
  const toast = useToast()
  const [sel, setSel] = useState<Driver | null>(null)
  const today = todayISO()
  const list = drivers.filter((d) => d.status === 'approved' || d.status === 'suspended')
  const duty = new Set(onDutyDrivers(db.drivers, operator.id, today).map((d) => d.id))
  const todayCount = (id: string) => bookings.filter((b) => b.driverId === id && b.date === today && b.status !== 'cancelled').length
  const cur = sel && db.drivers.find((d) => d.id === sel.id)

  return (
    <div>
      <PageHeader title="ドライバー一覧" description="承認済みのドライバーと稼働状況を確認します。新規の登録申請は「応募・審査」で承認します。" />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="承認済み" value={`${list.filter((d) => d.status === 'approved').length}名`} />
        <Stat label="稼働中（オンライン）" value={`${list.filter((d) => d.online).length}名`} />
        <Stat label="本日稼働予定" value={`${list.filter((d) => duty.has(d.id)).length}名`} />
        <Stat label="審査待ち" value={`${drivers.filter((d) => d.status === 'pending').length}名`} />
      </div>
      <div className="rounded-lg border bg-card">
        <Table>
          <THead><TR><TH>ドライバー</TH><TH>状態</TH><TH>稼働</TH><TH>本日の送迎</TH><TH>車両</TH><TH>稼働曜日</TH><TH>評価</TH><TH>実績</TH><TH /></TR></THead>
          <TBody>
            {list.map((d) => (
              <TR key={d.id} className="hover:bg-muted/40">
                <TD className="whitespace-nowrap"><p className="font-medium">{d.name}</p><p className="text-xs text-muted-foreground">{d.age}歳</p></TD>
                <TD><DriverStatusBadge status={d.status} /></TD>
                <TD>{d.status !== 'approved' ? '—' : d.online ? <Badge tone="solid">稼働中</Badge> : <Badge>休憩中</Badge>}</TD>
                <TD className="tabular-nums">{duty.has(d.id) ? `${todayCount(d.id)}件` : <span className="text-muted-foreground">稼働外</span>}</TD>
                <TD className="whitespace-nowrap text-xs">{d.vehicleName}<p className="text-muted-foreground">{d.capacity}名乗り</p></TD>
                <TD className="whitespace-nowrap text-xs">{d.weekdays.map((w) => WD[w]).join('')}</TD>
                <TD><span className="inline-flex items-center gap-1"><Star className="h-3.5 w-3.5 fill-accent text-accent" />{d.rating.toFixed(1)}</span></TD>
                <TD className="tabular-nums">{d.tripCount}回</TD>
                <TD><Button size="sm" variant="ghost" onClick={() => setSel(d)}>詳細</Button></TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </div>

      <Dialog open={!!cur} onOpenChange={(v) => !v && setSel(null)}>
        {cur && (
          <DialogContent title={cur.name} description={`${cur.age}歳・登録 ${formatDate(cur.registeredAt, { year: true })}`}>
            <dl className="divide-y">
              <KV label="状態"><DriverStatusBadge status={cur.status} /></KV>
              <KV label="電話番号">{cur.phone}</KV>
              <KV label="車両">{cur.vehicleName}（{cur.plate}）</KV>
              <KV label="定員">{cur.capacity}名</KV>
              <KV label="稼働曜日・時間">{cur.weekdays.map((w) => WD[w]).join('・')}　{cur.shiftStart}〜{cur.shiftEnd}</KV>
              <KV label="資格・講習"><span className="flex flex-wrap justify-end gap-1">{cur.qualifications.map((q) => <Badge key={q}>{q}</Badge>)}</span></KV>
            </dl>
            <p className="mb-1 mt-4 text-sm font-bold">直近の送迎</p>
            <ul className="space-y-1 text-sm text-muted-foreground">
              {bookings.filter((b) => b.driverId === cur.id).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).slice(0, 4).map((b) => <li key={b.id}>{formatDate(b.date)} {b.time}　{routeText(place, b)}</li>)}
            </ul>
            <DialogFooter>
              {cur.status === 'approved'
                ? <Button variant="outline" className="text-destructive" onClick={async () => { await api.setDriverSuspended(cur.id, true); toast('稼働を停止しました') }}>稼働を停止する</Button>
                : <Button onClick={async () => { await api.setDriverSuspended(cur.id, false); toast('稼働を再開できる状態にしました') }}>停止を解除する</Button>}
            </DialogFooter>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
