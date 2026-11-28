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
  const op = operators.find((o) => o.id === b.operatorId)!
  const auto = b.status === 'approved'
  const group = b.groupId ? bookings.filter((x) => x.groupId === b.groupId).sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time)) : [b]
  const sum = group.reduce((t, x) => t + x.fare, 0)

  return (
    <div className="mx-auto max-w-xl px-4 pb-16 pt-10 text-center sm:px-8">
      <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />
      <h1 className="mt-4 text-2xl font-bold">{auto ? '予約が確定しました' : '予約を受け付けました'}</h1>
      <p className="mt-2 text-sm text-muted-foreground">予約番号 <b className="text-foreground">{b.code}</b></p>

      <div className="mt-6 flex items-start gap-3 rounded-md bg-primary-soft p-4 text-left text-sm">
        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <p className="leading-relaxed">
          {auto
            ? 'ドライバーが決まり次第、予約状況ページでお知らせします。'
            : `${op.name}が内容を確認し、予約を承認するとドライバーの手配が始まります。通常、数時間以内にご連絡します。`}
        </p>
      </div>

      <ol className="mt-5 divide-y rounded-md border bg-card text-left">
        {group.map((x) => (
          <li key={x.id} className="flex items-start justify-between gap-3 p-3 text-sm">
            <div className="min-w-0"><p className="font-bold">{formatDate(x.date)} {x.time}{x.legLabel && <span className="ml-2 text-xs font-normal text-primary">{x.legLabel}</span>}</p><p className="text-muted-foreground">{places.find((p) => p.id === x.pickupId)?.name} → {places.find((p) => p.id === x.destinationId)?.name}</p></div>
            <p className="font-bold tabular-nums">{yen(x.fare)}</p>
          </li>
        ))}
      </ol>
      <dl className="mt-3 divide-y rounded-md border bg-card px-4 text-left">
        <KV label="人数">{b.passengers}名</KV>
        <KV label="お支払い合計">{yen(sum)}（{PAYMENT_LABEL[b.paymentMethod]}）</KV>
        <KV label="運行事業者">{op.name}</KV>
      </dl>

      <div className="mt-8 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Button asChild variant="accent" size="lg"><Link to={`/reservations/${b.id}`}>予約の状況を見る</Link></Button>
        <Button asChild size="lg" variant="outline"><Link to="/">ホームへ戻る</Link></Button>
      </div>
    </div>
  )
}
