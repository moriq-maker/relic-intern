import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Phone, Users } from 'lucide-react'
import type { TripStatus } from '@/types'
import { useDb } from '@/services/db'
import { api } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { Alert } from '@/components/ui/alert'
import { useToast } from '@/components/ui/toast'
import { MockMap } from '@/components/common/MockMap'
import { TRIP_LABEL, TRIP_STEPS } from '@/lib/domain'
import { formatDate, yen } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useDriverTrips } from './helpers'

export const NEXT_ACTION: Record<TripStatus, string> = {
  assigned: '迎えに出発する',
  pickup: '乗車場所に着きました',
  arrived: 'お客様が乗りました',
  riding: '送迎が完了しました',
  done: '完了しました',
}

export default function TripDetail() {
  const { id } = useParams()
  const db = useDb()
  const nav = useNavigate()
  const toast = useToast()
  const { reward, me } = useDriverTrips()
  const [busy, setBusy] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const b = db.bookings.find((x) => x.id === id && x.driverId === me.id)
  if (!b) return <div className="p-6 text-center text-lg">この送迎は見つかりません。<Link to="/driver/trips" className="mt-3 block font-bold text-primary">予定にもどる</Link></div>
  const from = db.places.find((p) => p.id === b.pickupId)!
  const to = db.places.find((p) => p.id === b.destinationId)!
  const t = db.tourists.find((x) => x.id === b.touristId)
  const idx = b.tripStatus ? TRIP_STEPS.indexOf(b.tripStatus) : 0
  const done = b.tripStatus === 'done'

  const advance = async () => {
    setBusy(true)
    await api.advanceTrip(b.id)
    setBusy(false)
    setConfirm(false)
    const next = b.tripStatus ? TRIP_STEPS[TRIP_STEPS.indexOf(b.tripStatus) + 1] : undefined
    if (next) toast(`「${TRIP_LABEL[next]}」に更新しました`)
  }

  return (
    <div className="px-4 pb-6 pt-4">
      <button onClick={() => nav(-1)} className="mb-2 flex items-center gap-1 py-2 text-lg font-medium text-muted-foreground"><ArrowLeft className="h-5 w-5" />もどる</button>
      <p className="text-lg font-bold text-primary">{formatDate(b.date)} {b.time}</p>

      <ol className="mt-3 grid grid-cols-5 gap-1" aria-label="送迎の進み具合">
        {TRIP_STEPS.map((s, i) => (
          <li key={s} className="text-center">
            <div className={cn('mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold', i < idx || done ? 'bg-primary text-primary-foreground' : i === idx ? 'bg-accent text-accent-foreground ring-4 ring-accent/25' : 'bg-muted text-muted-foreground')}>
              {i < idx || done ? <Check className="h-5 w-5" /> : i + 1}
            </div>
            <p className={cn('mt-1 text-[13px] leading-tight', i === idx && !done ? 'font-bold' : 'text-muted-foreground')}>{TRIP_LABEL[s]}</p>
          </li>
        ))}
      </ol>

      <div className="mt-5 rounded-2xl border bg-card p-5">
        <div className="relative space-y-4 pl-8">
          <div className="absolute bottom-3 left-[9px] top-3 w-0.5 bg-border" />
          <div className="relative"><span className="absolute -left-8 top-1 h-5 w-5 rounded-full border-[5px] border-primary bg-card" /><p className="text-sm text-muted-foreground">乗せる場所</p><p className="text-xl font-bold">{from.name}</p><p className="text-sm text-muted-foreground">{from.address}</p></div>
          <div className="relative"><span className="absolute -left-8 top-1 h-5 w-5 rounded-full bg-accent" /><p className="text-sm text-muted-foreground">降ろす場所</p><p className="text-xl font-bold">{to.name}</p><p className="text-sm text-muted-foreground">{to.address}</p></div>
        </div>
      </div>
      <MockMap places={db.places} from={from} to={to} showAll={false} progress={b.tripStatus === 'riding' ? 0.5 : undefined} className="mt-3 aspect-[16/9]" />

      <div className="mt-3 rounded-2xl border bg-card p-5">
        <p className="text-sm text-muted-foreground">お客様</p>
        <p className="mt-1 flex items-center gap-2 text-xl font-bold">{t?.name}さん<span className="flex items-center gap-1 text-lg font-normal"><Users className="h-5 w-5" />{b.passengers}名</span></p>
        {b.note ? <p className="mt-3 rounded-lg bg-warning px-3 py-2 text-base text-warning-foreground">連絡：{b.note}</p> : <p className="mt-2 text-muted-foreground">連絡事項はありません。</p>}
        <Button variant="outline" size="lg" className="mt-3 w-full" onClick={() => toast('デモのため発信はできません', 'error')}><Phone className="h-5 w-5" />お客様に電話する</Button>
        <p className="mt-3 text-base">報酬　<b className="text-xl">{yen(reward(b.fare))}</b>　／　お支払い：{b.paymentStatus === 'unpaid' ? '現地払い（運賃' + yen(b.fare) + 'を受け取る）' : '済み'}</p>
      </div>

      {done ? (
        <Alert tone="success" title="送迎が完了しました" className="mt-5 text-base">お疲れさまでした。報酬 {yen(reward(b.fare))} が記録されました。</Alert>
      ) : (
        <Button size="xl" className="mt-5 w-full" loading={busy} onClick={() => (b.tripStatus === 'riding' ? setConfirm(true) : advance())}>
          {b.tripStatus && NEXT_ACTION[b.tripStatus]}
        </Button>
      )}
      {done && <Button asChild size="xl" variant="outline" className="mt-3 w-full"><Link to="/driver">ホームにもどる</Link></Button>}

      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent title="送迎を完了しますか？" description={`${to.name}でお客様を降ろしましたか？`}>
          <DialogFooter>
            <Button size="lg" variant="outline" onClick={() => setConfirm(false)}>まだ</Button>
            <Button size="lg" loading={busy} onClick={advance}>はい、完了します</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
