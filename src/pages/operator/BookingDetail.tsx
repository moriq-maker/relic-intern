import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/form'
import { useToast } from '@/components/ui/toast'
import { MockMap } from '@/components/common/MockMap'
import { KV } from '@/components/common/misc'
import { BookingBadge } from '@/components/common/status'
import { api } from '@/services/api'
import { cancelFeeFor, driverReward, isPast, PAYMENT_LABEL, platformFee, TRIP_LABEL, TRIP_STEPS } from '@/lib/domain'
import { formatDate, formatDateTime, yen } from '@/lib/format'
import { cn } from '@/lib/utils'
import { AssignDialog, JobDialog, useOp } from './helpers'

export default function BookingDetail() {
  const { id } = useParams()
  const { db, operator, bookings, place, tourist, driver, jobs } = useOp()
  const toast = useToast()
  const [assign, setAssign] = useState(false)
  const [job, setJob] = useState(false)
  const [reject, setReject] = useState<null | 'reject' | 'cancel'>(null)
  const [reason, setReason] = useState('')
  const b = bookings.find((x) => x.id === id)
  if (!b) return <div className="p-8 text-center text-muted-foreground">予約が見つかりません。<Link to="/operator/bookings" className="ml-2 text-primary underline">一覧へ</Link></div>
  const t = tourist(b.touristId)
  const d = driver(b.driverId)
  const openJob = jobs.find((j) => j.bookingId === b.id && j.status === 'open')
  const idx = b.tripStatus ? TRIP_STEPS.indexOf(b.tripStatus) : -1
  const past = isPast(b)

  return (
    <div>
      <Link to="/operator/bookings" className="mb-3 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />予約一覧</Link>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <h1 className="text-xl font-bold sm:text-2xl">{b.code}</h1><BookingBadge booking={b} />
        <span className="text-sm text-muted-foreground">申込日時 {formatDateTime(b.createdAt)}</span>
      </div>

      {b.status === 'requested' && (
        <Alert tone="warning" title="この予約は承認待ちです" className="mb-4" action={<div className="flex gap-2"><Button size="sm" variant="outline" className="bg-card" onClick={() => setReject('reject')}>見送る</Button><Button size="sm" onClick={async () => { await api.approveBooking(b.id); toast('予約を承認しました') }}>承認する</Button></div>}>
          承認すると観光客に通知され、ドライバーの配車が可能になります。
        </Alert>
      )}
      {b.status === 'approved' && !b.driverId && <Alert tone="warning" title="ドライバーが未割当です" className="mb-4" action={<div className="flex gap-2">{!openJob && <Button size="sm" variant="outline" className="bg-card" onClick={() => setJob(true)}>募集する</Button>}<Button size="sm" onClick={() => setAssign(true)}>割り当てる</Button></div>}>{openJob ? `募集中です（応募 ${db.applications.filter((a) => a.jobId === openJob.id && a.status === 'applied').length}件）。` : '直接割り当てるか、ドライバー募集を作成してください。'}</Alert>}

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-5">
          <MockMap places={db.places} from={place(b.pickupId)} to={place(b.destinationId)} showAll={false} className="aspect-[16/8]" />
          <section className="rounded-lg border bg-card px-4 py-1"><dl className="divide-y">
            <KV label="乗車日時">{formatDate(b.date, { year: true })} {b.time}</KV>
            <KV label="出発地">{place(b.pickupId).name}</KV>
            <KV label="目的地">{place(b.destinationId).name}</KV>
            <KV label="人数">{b.passengers}名</KV>
            <KV label="連絡事項">{b.note ?? 'なし'}</KV>
          </dl></section>
          <section className="rounded-lg border bg-card p-4">
            <h2 className="mb-3 font-bold">送迎の進行</h2>
            <ol className="flex flex-wrap items-center gap-y-2">
              {[{ label: '承認', done: b.status !== 'requested' && b.status !== 'rejected' && b.status !== 'cancelled' }, ...TRIP_STEPS.map((s, i) => ({ label: TRIP_LABEL[s], done: i <= idx }))].map((s, i, arr) => (
                <li key={s.label} className="flex items-center">
                  <span className={cn('flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium', s.done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>{s.done && <Check className="h-3 w-3" />}{s.label}</span>
                  {i < arr.length - 1 && <span className="mx-1 h-px w-3 bg-border" />}
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-5">
          <section className="rounded-lg border bg-card px-4 py-1"><h2 className="pt-3 font-bold">お客様</h2><dl className="divide-y">
            <KV label="お名前">{t?.name}</KV><KV label="居住地">{t?.homeCity}</KV><KV label="連絡先">{t?.phone}</KV>
          </dl></section>
          <section className="rounded-lg border bg-card px-4 py-1"><h2 className="pt-3 font-bold">ドライバー</h2>
            {d ? <dl className="divide-y"><KV label="担当">{d.name}</KV><KV label="車両">{d.vehicleName}</KV><KV label="ナンバー">{d.plate}</KV><KV label="報酬">{yen(driverReward(b.fare, operator.driverRewardRate))}</KV></dl>
              : <p className="py-3 text-sm text-muted-foreground">未割当</p>}
            {d && !past && !b.tripStatus?.match(/pickup|arrived|riding/) && <div className="pb-3"><Button size="sm" variant="outline" onClick={() => setAssign(true)}>変更する</Button> <Button size="sm" variant="ghost" onClick={async () => { await api.unassignDriver(b.id); toast('割り当てを解除しました') }}>解除</Button></div>}
          </section>
          <section className="rounded-lg border bg-card px-4 py-1"><h2 className="pt-3 font-bold">金額</h2><dl className="divide-y">
            <KV label="運賃">{yen(b.fare)}</KV>
            <KV label="システム手数料（8%）">{yen(platformFee(b.fare, operator.feeRate))}</KV>
            <KV label="お支払い">{PAYMENT_LABEL[b.paymentMethod]}・{b.paymentStatus === 'paid' ? '支払い済み' : b.paymentStatus === 'refunded' ? '返金済み' : '現地払い'}</KV>
            {b.cancelFee !== undefined && <KV label="キャンセル料">{yen(b.cancelFee)}</KV>}
            {b.cancelReason && <KV label="理由">{b.cancelReason}</KV>}
          </dl></section>
          {!past && b.status === 'approved' && !b.tripStatus?.match(/pickup|arrived|riding/) && (
            <Button variant="outline" className="w-full text-destructive hover:text-destructive" onClick={() => setReject('cancel')}>この予約をキャンセルする</Button>
          )}
        </div>
      </div>

      <AssignDialog booking={assign ? b : null} open={assign} onOpenChange={setAssign} />
      <JobDialog booking={job ? b : null} open={job} onOpenChange={setJob} />
      <Dialog open={!!reject} onOpenChange={(v) => !v && setReject(null)}>
        <DialogContent title={reject === 'cancel' ? '予約をキャンセルしますか？' : '予約を見送りますか？'}>
          {reject === 'cancel' && <Alert tone="warning" className="mb-3">運行側の都合によるキャンセルです。お支払い済みの場合は全額返金されます（事業者都合のため、キャンセル料 {yen(cancelFeeFor({ ...b, date: '2099-01-01' }))} が発生しません）。</Alert>}
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="観光客に伝える理由（例：ドライバーの手配が難しいため）" />
          <DialogFooter><Button variant="outline" onClick={() => setReject(null)}>戻る</Button><Button variant="destructive" onClick={async () => { await api.rejectBooking(b.id, reason || '運行体制の都合により対応できませんでした'); setReject(null); toast('予約を見送りました') }}>確定する</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
