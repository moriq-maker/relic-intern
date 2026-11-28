import { useState } from 'react'
import { Check, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/form'
import { EmptyState, KV, PageHeader } from '@/components/common/misc'
import { ApplicationBadge, DriverStatusBadge } from '@/components/common/status'
import { api, ApiError } from '@/services/api'
import { useToast } from '@/components/ui/toast'
import { driverConflict } from '@/lib/domain'
import { formatDate, formatDateTime, yen } from '@/lib/format'
import type { Driver } from '@/types'
import { routeText, useOp } from './helpers'

const WD = ['日', '月', '火', '水', '木', '金', '土']

export default function Applications() {
  const { db, drivers, jobs, applications, bookings, place, driver } = useOp()
  const toast = useToast()
  const [err, setErr] = useState('')
  const [review, setReview] = useState<Driver | null>(null)
  const [note, setNote] = useState('')
  const pendingDrivers = drivers.filter((d) => d.status === 'pending')
  const rejected = drivers.filter((d) => d.status === 'rejected')
  const apps = [...applications].sort((a, b) => (a.status === 'applied' ? 0 : 1) - (b.status === 'applied' ? 0 : 1) || b.createdAt.localeCompare(a.createdAt))
  const waiting = applications.filter((a) => a.status === 'applied').length

  const decide = async (id: string, ok: boolean) => {
    setErr('')
    try { await api.decideApplication(id, ok); toast(ok ? '採用し、配車を確定しました' : '不採用にしました') } catch (e) { setErr((e as ApiError).message) }
  }

  return (
    <div>
      <PageHeader title="応募・審査" description="送迎業務への応募と、ドライバーの新規登録を審査します。ドライバーは承認後に稼働できます。" />
      <Tabs defaultValue="apps">
        <TabsList>
          <TabsTrigger value="apps">業務への応募{waiting > 0 && <Badge tone="amber">{waiting}</Badge>}</TabsTrigger>
          <TabsTrigger value="reg">登録審査{pendingDrivers.length > 0 && <Badge tone="amber">{pendingDrivers.length}</Badge>}</TabsTrigger>
        </TabsList>

        <TabsContent value="apps">
          {err && <Alert tone="error" className="mb-3">{err}</Alert>}
          <div className="rounded-lg border bg-card">
            {apps.length === 0 ? <EmptyState title="応募はまだありません" /> : (
              <Table>
                <THead><TR><TH>応募者</TH><TH>募集内容</TH><TH>報酬</TH><TH>メッセージ</TH><TH>応募日時</TH><TH>状況</TH><TH /></TR></THead>
                <TBody>
                  {apps.map((a) => {
                    const d = driver(a.driverId)
                    const j = jobs.find((x) => x.id === a.jobId)
                    const b = bookings.find((x) => x.id === j?.bookingId)
                    const conflict = b && d ? driverConflict(db.bookings, d.id, b.date, b.time, b.id) : undefined
                    return (
                      <TR key={a.id}>
                        <TD className="whitespace-nowrap"><p className="font-medium">{d?.name}</p><p className="text-xs text-muted-foreground">★{d?.rating.toFixed(1)}・{d?.tripCount}回</p></TD>
                        <TD>{b && <><p>{routeText(place, b)}</p><p className="text-xs text-muted-foreground">{formatDate(b.date)} {b.time}・{b.passengers}名</p></>}{conflict && <Badge tone="red" className="mt-1">時間が重複</Badge>}</TD>
                        <TD className="tabular-nums">{j && yen(j.pay)}</TD>
                        <TD className="max-w-48 text-xs text-muted-foreground">{a.message || '—'}</TD>
                        <TD className="whitespace-nowrap text-xs">{formatDateTime(a.createdAt)}</TD>
                        <TD><ApplicationBadge status={a.status} /></TD>
                        <TD className="whitespace-nowrap text-right">
                          {a.status === 'applied' && <><Button size="sm" variant="outline" className="mr-1.5" onClick={() => decide(a.id, false)}>不採用</Button><Button size="sm" disabled={!!conflict} onClick={() => decide(a.id, true)}>採用して配車</Button></>}
                        </TD>
                      </TR>
                    )
                  })}
                </TBody>
              </Table>
            )}
          </div>
        </TabsContent>

        <TabsContent value="reg">
          <div className="space-y-3">
            {pendingDrivers.length === 0 && <EmptyState title="審査待ちのドライバーはいません" />}
            {pendingDrivers.map((d) => (
              <section key={d.id} className="flex flex-col gap-3 rounded-lg border bg-card p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{d.name}（{d.age}歳）<span className="ml-2 text-xs font-normal text-muted-foreground">申請日 {d.registeredAt && formatDate(d.registeredAt)}</span></p>
                  <p className="mt-1 text-sm text-muted-foreground">{d.vehicleName}・{d.capacity}名乗り／{d.weekdays.map((w) => WD[w]).join('')}</p>
                  <p className="mt-1.5 flex flex-wrap gap-1">{d.qualifications.map((q) => <Badge key={q} tone="green">{q}</Badge>)}{!d.qualifications.some((q) => q.includes('講習')) && <Badge tone="red">運転者講習 未提出</Badge>}</p>
                </div>
                <div className="flex gap-2"><Button variant="outline" onClick={() => { setReview(d); setNote('') }}><X className="h-4 w-4" />見送る</Button><Button onClick={async () => { await api.reviewDriver(d.id, true); toast(`${d.name}さんを承認しました`) }}><Check className="h-4 w-4" />承認する</Button></div>
              </section>
            ))}
            {rejected.length > 0 && <p className="pt-3 text-sm font-bold">見送りの履歴</p>}
            {rejected.map((d) => <div key={d.id} className="flex items-center justify-between rounded-lg border bg-card px-4 py-3 text-sm"><span>{d.name}</span><span className="text-muted-foreground">{d.reviewNote}</span><DriverStatusBadge status={d.status} /></div>)}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={!!review} onOpenChange={(v) => !v && setReview(null)}>
        <DialogContent title={`${review?.name}さんの登録を見送りますか？`} description="理由はドライバーに表示されます。">
          <dl className="mb-3 divide-y rounded-md border px-3"><KV label="車両">{review?.vehicleName}</KV></dl>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder="例：運転者講習の修了証が未提出のため" />
          <DialogFooter><Button variant="outline" onClick={() => setReview(null)}>戻る</Button><Button variant="destructive" onClick={async () => { if (review) await api.reviewDriver(review.id, false, note); setReview(null); toast('見送りました') }}>見送りを確定</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
