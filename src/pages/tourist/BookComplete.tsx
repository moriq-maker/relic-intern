import { Link, useParams } from 'react-router-dom'
import { CheckCircle2, Clock } from 'lucide-react'
import { useDb } from '@/services/db'
import { Button } from '@/components/ui/button'
import { KV } from '@/components/common/misc'
import { formatDate, yen } from '@/lib/format'
import { PAYMENT_LABEL } from '@/lib/domain'

export default function BookComplete() {
  const { id } = useParams()
  const { bookings, places, operators } = useDb()
  const b = bookings.find((x) => x.id === id)
  if (!b) return <div className="p-8 text-center text-muted-foreground">予約が見つかりません。</div>
  const from = places.find((p) => p.id === b.pickupId)!
  const to = places.find((p) => p.id === b.destinationId)!
  const op = operators.find((o) => o.id === b.operatorId)!
  const auto = b.status === 'approved'

  return (
    <div className="mx-auto max-w-xl px-4 pb-16 pt-10 text-center sm:px-8">
      <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />
      <h1 className="mt-4 text-2xl font-bold">{auto ? '予約が確定しました' : '予約を受け付けました'}</h1>
      <p className="mt-2 text-sm text-muted-foreground">予約番号 <b className="text-foreground">{b.code}</b></p>

      <div className="mt-6 flex items-start gap-3 rounded-xl bg-primary-soft p-4 text-left text-sm">
        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <p className="leading-relaxed">
          {auto
            ? 'ドライバーが決まり次第、予約状況ページでお知らせします。'
            : `${op.name}が内容を確認し、予約を承認するとドライバーの手配が始まります。通常、数時間以内にご連絡します。`}
        </p>
      </div>

      <dl className="mt-5 divide-y rounded-xl border bg-card px-4 text-left">
        <KV label="ご乗車">{from.name} → {to.name}</KV>
        <KV label="日時">{formatDate(b.date, { year: true })} {b.time}</KV>
        <KV label="人数">{b.passengers}名</KV>
        <KV label="お支払い">{yen(b.fare)}（{PAYMENT_LABEL[b.paymentMethod]}）</KV>
        <KV label="運行事業者">{op.name}</KV>
      </dl>

      <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button asChild size="lg"><Link to={`/reservations/${b.id}`}>予約の状況を見る</Link></Button>
        <Button asChild size="lg" variant="outline"><Link to="/">ホームへ戻る</Link></Button>
      </div>
    </div>
  )
}
