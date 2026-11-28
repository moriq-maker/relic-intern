import { useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, CreditCard, QrCode, Banknote, ShieldCheck } from 'lucide-react'
import { useDb } from '@/services/db'
import { api, ApiError } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Textarea } from '@/components/ui/form'
import { Stepper, KV } from '@/components/common/misc'
import { calcFare, PAYMENT_LABEL } from '@/lib/domain'
import { formatDate, yen } from '@/lib/format'
import { legsComplete, onewayLegs, stayLegs } from '@/lib/legs'
import { cn } from '@/lib/utils'
import type { PaymentMethod } from '@/types'
import { useDraft } from './draft'
import { BOOK_STEPS } from './BookRoute'
import { STAY_STEPS } from './BookStay'

const PAY: { id: PaymentMethod; Icon: typeof CreditCard; sub: string }[] = [
  { id: 'card', Icon: CreditCard, sub: 'VISA / Mastercard / JCB（デモ：入力不要）' },
  { id: 'paypay', Icon: QrCode, sub: 'QRコード決済（デモ）' },
  { id: 'onsite', Icon: Banknote, sub: '乗車時にドライバーへお支払い' },
]

export default function BookConfirm() {
  const db = useDb()
  const { draft, patch, reset } = useDraft()
  const nav = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<{ title: string; message: string; code?: string } | null>(null)
  const [agree, setAgree] = useState(false)
  const stay = draft.mode === 'stay'
  const place = (id: string) => db.places.find((p) => p.id === id)!

  const legs = useMemo(() => (stay ? stayLegs(draft.stay) : onewayLegs(draft)), [stay, draft])
  const quotes = legs.map((l) => calcFare(place(l.pickupId), place(l.destinationId), draft.passengers)) // eslint-disable-line react-hooks/exhaustive-deps
  const total = quotes.reduce((s, q) => s + q.total, 0)
  const firstArea = legs[0] && db.areas.find((a) => a.id === place(legs[0].pickupId).areaId)
  const operator = db.operators.find((o) => o.id === firstArea?.operatorId)

  if (!legsComplete(legs) || !firstArea || !operator) return <Navigate to={stay ? '/book/stay' : '/book/route'} replace />
  const back = stay ? '/book/stay' : '/book/datetime'

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      const created = await api.createBookings(
        legs.map((l, i) => ({
          areaId: place(l.pickupId).areaId,
          pickupId: l.pickupId,
          destinationId: l.destinationId,
          date: l.date,
          time: l.time!,
          passengers: draft.passengers,
          fare: quotes[i].total,
          note: draft.note || undefined,
          paymentMethod: draft.payment,
          legLabel: l.label || undefined,
        })),
      )
      reset()
      nav(`/book/complete/${created[0].id}`, { replace: true })
    } catch (e) {
      const err = e as ApiError
      if (err.code === 'slot_full') setError({ title: '満席になりました', message: err.message, code: err.code })
      else if (err.code === 'payment_failed') setError({ title: 'お支払いエラー', message: err.message, code: err.code })
      else setError({ title: 'エラーが発生しました', message: err.message || '通信状況をご確認のうえ、もう一度お試しください。' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="px-4 pb-32 pt-5">
      <Stepper steps={stay ? STAY_STEPS : BOOK_STEPS} current={stay ? 1 : 2} />
      <button onClick={() => nav(back)} className="mt-5 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />内容を変更する</button>
      <h1 className="mb-4 mt-2 text-xl font-bold">予約内容の確認</h1>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <section>
            <h2 className="mb-2 font-bold">送迎の内容（{legs.length}件・{draft.passengers}名）</h2>
            <ol className="divide-y rounded-md border bg-card">
              {legs.map((l, i) => (
                <li key={l.key} className="flex items-start gap-3 p-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{i + 1}</span>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{formatDate(l.date)} {l.time}{l.label && <span className="ml-2 text-xs font-normal text-primary">{l.label}</span>}</p>
                    <p className="text-sm">{place(l.pickupId).name} → {place(l.destinationId).name}</p>
                    <p className="text-xs text-muted-foreground">約{quotes[i].minutes}分・{quotes[i].km.toFixed(1)}km</p>
                  </div>
                  <p className="font-bold tabular-nums">{yen(quotes[i].total)}</p>
                </li>
              ))}
            </ol>
            <Textarea className="mt-3" value={draft.note} onChange={(e) => patch({ note: e.target.value })} placeholder="ドライバーへの連絡事項（任意）例：大きな荷物があります" maxLength={200} />
          </section>

          <section>
            <h2 className="mb-2 font-bold">お支払い方法</h2>
            <div role="radiogroup" className="space-y-2">
              {PAY.map(({ id, Icon, sub }) => (
                <button key={id} role="radio" aria-checked={draft.payment === id} onClick={() => patch({ payment: id })}
                  className={cn('flex w-full items-center gap-3 rounded-md border bg-card px-4 py-3 text-left', draft.payment === id ? 'border-primary ring-1 ring-primary' : 'hover:bg-muted/50')}>
                  <Icon className="h-5 w-5 text-primary" />
                  <span className="flex-1"><span className="block font-medium">{PAYMENT_LABEL[id]}</span><span className="block text-xs text-muted-foreground">{sub}</span></span>
                  <span className={cn('flex h-5 w-5 items-center justify-center rounded-full border-2', draft.payment === id ? 'border-primary' : 'border-input')}>{draft.payment === id && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}</span>
                </button>
              ))}
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" />決済はデモ用の疑似処理です。実際の請求は発生しません。</p>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-md border bg-card p-4">
            <h2 className="mb-1 font-bold">料金</h2>
            <dl className="divide-y">
              {legs.map((l, i) => <KV key={l.key} label={`${i + 1}. ${place(l.pickupId).name}→${place(l.destinationId).name}`}>{yen(quotes[i].total)}</KV>)}
            </dl>
            <div className="mt-1 flex items-baseline justify-between border-t pt-3"><span className="font-bold">お支払い合計</span><span className="text-2xl font-bold tabular-nums">{yen(total)}</span></div>
            <p className="mt-1 text-xs text-muted-foreground">税込。高速料金・待機料金は発生しません。</p>
          </section>
          <section className="rounded-md bg-muted p-4 text-sm leading-relaxed">
            <p className="font-bold">この送迎の運行について</p>
            <p className="mt-1 text-muted-foreground">運行主体：{operator.name}<br />地方シャトルは予約・配車管理を支援するプラットフォームです。</p>
            <p className="mt-3 font-bold">キャンセルについて</p>
            <p className="mt-1 text-muted-foreground">各送迎の24時間前まで無料。それ以降は、その送迎の運賃の50%をいただきます。</p>
          </section>
          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-5 w-5 accent-[hsl(174_82%_30%)]" />
            <span>上記の内容と、運行事業者が予約を承認した時点で確定することに同意します。</span>
          </label>
          {error && (
            <Alert tone="error" title={error.title}>
              {error.message}
              {error.code === 'slot_full' && <Button size="sm" variant="outline" className="mt-2 bg-card" onClick={() => nav(back)}>別の時間を選ぶ</Button>}
              {error.code === 'payment_failed' && <Button size="sm" variant="outline" className="mt-2 bg-card" onClick={() => { patch({ payment: 'onsite' }); setError(null) }}>現地払いに変更する</Button>}
            </Alert>
          )}
        </div>
      </div>

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t bg-card">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3">
          <div><p className="text-xs text-muted-foreground">お支払い合計</p><p className="text-xl font-bold tabular-nums">{yen(total)}</p></div>
          <Button variant="accent" size="lg" disabled={!agree} loading={busy} onClick={submit} className="min-w-44 font-bold">{busy ? '予約しています' : '予約を申し込む'}</Button>
        </div>
      </div>
    </div>
  )
}
