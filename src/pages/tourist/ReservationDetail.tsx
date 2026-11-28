import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Car, Phone, Check } from 'lucide-react'
import { useDb } from '@/services/db'
import { api } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/form'
import { useToast } from '@/components/ui/toast'
import { MockMap } from '@/components/common/MockMap'
import { KV } from '@/components/common/misc'
import { BookingBadge } from '@/components/common/status'
import { cancelFeeFor, isPast, PAYMENT_LABEL, TRIP_LABEL, TRIP_STEPS } from '@/lib/domain'
import { formatDate, yen } from '@/lib/format'
import { cn } from '@/lib/utils'

export default function ReservationDetail() {
  const { id } = useParams()
  const db = useDb()
  const nav = useNavigate()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const b = db.bookings.find((x) => x.id === id)
  if (!b) return <div className="p-8 text-center text-muted-foreground">予約が見つかりません。<Link to="/reservations" className="ml-2 text-primary underline">一覧へ</Link></div>
  const from = db.places.find((p) => p.id === b.pickupId)!
  const to = db.places.find((p) => p.id === b.destinationId)!
  const op = db.operators.find((o) => o.id === b.operatorId)!
  const driver = db.drivers.find((d) => d.id === b.driverId)
  const fee = cancelFeeFor(b)
  const canCancel = !isPast(b) && !b.tripStatus?.match(/pickup|arrived|riding/)

  const idx = b.tripStatus ? TRIP_STEPS.indexOf(b.tripStatus) : -1
  const progress = b.tripStatus === 'riding' ? 0.45 : b.tripStatus === 'done' ? 1 : b.tripStatus === 'pickup' ? 0 : b.tripStatus === 'arrived' ? 0 : undefined

  const timeline = [
    { label: '予約を申し込み', done: true },
    { label: '運行事業者が承認', done: b.status !== 'requested' && b.status !== 'rejected' && b.status !== 'cancelled' },
    { label: 'ドライバー決定（配車確定）', done: idx >= 0 },
    { label: '迎車中', done: idx >= 1 },
    { label: '到着済み', done: idx >= 2 },
    { label: '乗車中', done: idx >= 3 },
    { label: '送迎完了', done: idx >= 4 },
  ]

  const cancel = async () => {
    setBusy(true)
    await api.cancelBooking(b.id, reason || 'お客様都合')
    setBusy(false)
    setOpen(false)
    toast('予約をキャンセルしました')
  }

  return (
    <div className="px-4 pb-12 pt-5 sm:px-8">
      <button onClick={() => nav(-1)} className="mb-3 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />戻る</button>
      <div className="mb-4 flex items-center gap-3">
        <h1 className="text-xl font-bold">{formatDate(b.date)} {b.time}</h1>
        <BookingBadge booking={b} />
      </div>

      {b.groupId && (() => {
        const sib = db.bookings.filter((x) => x.groupId === b.groupId && x.id !== b.id).sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time))
        return sib.length ? (
          <div className="mb-4 rounded-md border bg-muted/50 p-3 text-sm">
            <p className="mb-1 font-bold">同時に予約した、ほかの送迎{b.legLabel && <span className="ml-2 text-xs font-normal text-primary">（この送迎：{b.legLabel}）</span>}</p>
            <ul className="space-y-1">{sib.map((x) => <li key={x.id}><Link to={`/reservations/${x.id}`} className="text-primary underline">{formatDate(x.date)} {x.time}　{x.legLabel ?? ''}</Link></li>)}</ul>
          </div>
        ) : null
      })()}
      {b.status === 'requested' && <Alert tone="info" title="運行事業者の承認待ちです" className="mb-4">{op.name}が内容を確認しています。承認されるとドライバーの手配が始まります。</Alert>}
      {b.status === 'approved' && !b.driverId && <Alert tone="info" title="ドライバーを手配しています" className="mb-4">予約は確定しています。ドライバーが決まり次第、こちらでお知らせします。</Alert>}
      {b.status === 'rejected' && <Alert tone="error" title="予約が承認されませんでした" className="mb-4">{b.cancelReason ?? '運行体制の都合により、ご希望の時間は対応できませんでした。'} お支払い済みの場合は全額返金されます。別の日時で再度お申し込みください。</Alert>}
      {b.status === 'cancelled' && <Alert tone="warning" title="キャンセル済みです" className="mb-4">{b.cancelFee ? `キャンセル料 ${yen(b.cancelFee)} が発生しました。` : 'キャンセル料は発生していません。'}{b.paymentStatus === 'refunded' && ' お支払い済みの金額は返金されます。'}</Alert>}
      {b.tripStatus === 'pickup' && <Alert tone="success" title="ドライバーが向かっています" className="mb-4">{from.name}でお待ちください。</Alert>}
      {b.tripStatus === 'arrived' && <Alert tone="success" title="ドライバーが到着しました" className="mb-4">{driver?.vehicleName}（{driver?.plate}）をお探しください。</Alert>}

      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-5">
          {(b.tripStatus || idx >= 0) && <MockMap places={db.places} from={from} to={to} progress={progress} showAll={false} className="aspect-[16/10]" />}
          <section>
            <h2 className="mb-2 font-bold">進行状況</h2>
            {b.status === 'rejected' || b.status === 'cancelled' ? (
              <p className="text-sm text-muted-foreground">この予約は進行していません。</p>
            ) : (
              <ol className="space-y-0">
                {timeline.map((t, i) => (
                  <li key={t.label} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span className={cn('flex h-5 w-5 items-center justify-center rounded-full border-2', t.done ? 'border-primary bg-primary text-primary-foreground' : 'border-input bg-card')}>
                        {t.done && <Check className="h-3 w-3" />}
                      </span>
                      {i < timeline.length - 1 && <span className={cn('h-6 w-px', timeline[i + 1].done ? 'bg-primary' : 'bg-border')} />}
                    </div>
                    <p className={cn('-mt-0.5 text-sm', t.done ? 'font-medium' : 'text-muted-foreground')}>{t.label}</p>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>

        <div className="space-y-5">
          {driver && b.status !== 'cancelled' && (
            <section className="rounded-xl border bg-card p-4">
              <p className="mb-2 text-xs text-muted-foreground">担当ドライバー</p>
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-lg font-bold text-primary">{driver.name.slice(0, 1)}</span>
                <div className="flex-1">
                  <p className="font-bold">{driver.name}さん</p>
                  <p className="flex items-center gap-1 text-sm text-muted-foreground"><Car className="h-3.5 w-3.5" />{driver.vehicleName}・{driver.plate}</p>
                </div>
                <Button variant="outline" size="icon" aria-label="電話する" onClick={() => toast('デモのため発信はできません', 'error')}><Phone className="h-4 w-4" /></Button>
              </div>
              {b.tripStatus && <p className="mt-3 rounded-md bg-primary-soft px-3 py-2 text-sm font-medium text-primary">現在：{TRIP_LABEL[b.tripStatus]}</p>}
            </section>
          )}
          <section className="rounded-xl border bg-card px-4">
            <dl className="divide-y">
              <KV label="予約番号">{b.code}</KV>
              <KV label="出発地">{from.name}</KV>
              <KV label="目的地">{to.name}</KV>
              <KV label="人数">{b.passengers}名</KV>
              <KV label="運賃">{yen(b.fare)}</KV>
              <KV label="お支払い">{PAYMENT_LABEL[b.paymentMethod]}（{b.paymentStatus === 'paid' ? '支払い済み' : b.paymentStatus === 'refunded' ? '返金済み' : '乗車時払い'}）</KV>
              <KV label="運行事業者">{op.name}</KV>
              {b.note && <KV label="連絡事項">{b.note}</KV>}
            </dl>
          </section>
          {canCancel && <Button variant="outline" className="w-full text-destructive hover:text-destructive" onClick={() => setOpen(true)}>この予約をキャンセルする</Button>}
          {!canCancel && !isPast(b) && <p className="text-center text-xs text-muted-foreground">送迎が始まっているため、キャンセルは運行事業者へお電話ください（{op.phone}）。</p>}
          {isPast(b) && b.status === 'completed' && <Button asChild variant="outline" className="w-full"><Link to="/book/route">同じ場所で、もう一度予約する</Link></Button>}
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="予約をキャンセルしますか？">
          {fee > 0 ? <Alert tone="warning" title={`キャンセル料 ${yen(fee)} が発生します`}>乗車の24時間前を過ぎているため、運賃の50%をいただきます。</Alert> : <Alert tone="success">乗車の24時間前までのため、キャンセル料はかかりません。</Alert>}
          <Textarea className="mt-3" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="理由（任意）" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>戻る</Button>
            <Button variant="destructive" loading={busy} onClick={cancel}>キャンセルを確定する</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
