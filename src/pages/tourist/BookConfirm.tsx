import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, CreditCard, QrCode, Banknote, ShieldCheck } from 'lucide-react'
import { useDb } from '@/services/db'
import { api, ApiError } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Stepper, KV } from '@/components/common/misc'
import { calcFare, PAYMENT_LABEL } from '@/lib/domain'
import { formatDate, yen } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { PaymentMethod } from '@/types'
import { useDraft } from './draft'
import { BOOK_STEPS } from './BookRoute'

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

  const from = db.places.find((p) => p.id === draft.pickupId)
  const to = db.places.find((p) => p.id === draft.destinationId)
  const area = db.areas.find((a) => a.id === from?.areaId)
  const operator = db.operators.find((o) => o.id === area?.operatorId)
  if (!from || !to || !area || !operator) return <Navigate to="/book/route" replace />
  if (!draft.time) return <Navigate to="/book/datetime" replace />

  const quote = calcFare(from, to, draft.passengers)

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      const b = await api.createBooking({
        areaId: area.id,
        pickupId: from.id,
        destinationId: to.id,
        date: draft.date,
        time: draft.time!,
        passengers: draft.passengers,
        fare: quote.total,
        note: draft.note || undefined,
        paymentMethod: draft.payment,
      })
      reset()
      nav(`/book/complete/${b.id}`, { replace: true })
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
    <div className="px-4 pb-32 pt-5 sm:px-8">
      <Stepper steps={BOOK_STEPS} current={2} />
      <button onClick={() => nav('/book/datetime')} className="mt-5 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />日時を変更する
      </button>
      <h1 className="mb-4 mt-2 text-xl font-bold">予約内容の確認</h1>

      <div className="grid gap-6 md:grid-cols-[1.2fr_1fr]">
        <div className="space-y-6">
          <section className="rounded-xl border bg-card p-4">
            <div className="relative space-y-4 pl-7">
              <div className="absolute bottom-3 left-[7px] top-3 w-px bg-border" />
              <div className="relative">
                <span className="absolute -left-7 top-1 h-3.5 w-3.5 rounded-full border-[3.5px] border-primary bg-card" />
                <p className="text-xs text-muted-foreground">出発地</p>
                <p className="font-bold">{from.name}</p>
              </div>
              <div className="relative">
                <span className="absolute -left-7 top-1 h-3.5 w-3.5 rounded-full bg-accent" />
                <p className="text-xs text-muted-foreground">目的地</p>
                <p className="font-bold">{to.name}</p>
              </div>
            </div>
            <dl className="mt-3 divide-y border-t">
              <KV label="乗車日時">{formatDate(draft.date, { year: true })} {draft.time}</KV>
              <KV label="ご利用人数">{draft.passengers}名</KV>
              <KV label="所要時間の目安">約{quote.minutes}分（{quote.km.toFixed(1)}km）</KV>
              {draft.note && <KV label="連絡事項">{draft.note}</KV>}
            </dl>
          </section>

          <section>
            <h2 className="mb-2 font-bold">お支払い方法</h2>
            <div role="radiogroup" className="space-y-2">
              {PAY.map(({ id, Icon, sub }) => (
                <button
                  key={id}
                  role="radio"
                  aria-checked={draft.payment === id}
                  onClick={() => patch({ payment: id })}
                  className={cn('flex w-full items-center gap-3 rounded-xl border bg-card px-4 py-3 text-left', draft.payment === id ? 'border-primary ring-1 ring-primary' : 'hover:bg-muted/50')}
                >
                  <Icon className="h-5 w-5 text-primary" />
                  <span className="flex-1">
                    <span className="block font-medium">{PAYMENT_LABEL[id]}</span>
                    <span className="block text-xs text-muted-foreground">{sub}</span>
                  </span>
                  <span className={cn('flex h-5 w-5 items-center justify-center rounded-full border-2', draft.payment === id ? 'border-primary' : 'border-input')}>
                    {draft.payment === id && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" />決済はデモ用の疑似処理です。実際の請求は発生しません。</p>
          </section>
        </div>

        <div className="space-y-4">
          <section className="rounded-xl border bg-card p-4">
            <h2 className="mb-1 font-bold">料金</h2>
            <dl className="divide-y">
              <KV label="基本運賃">{yen(quote.base)}</KV>
              <KV label={`距離運賃（${quote.km.toFixed(1)}km）`}>{yen(quote.distance)}</KV>
              {quote.extraPassengers > 0 && <KV label="人数加算">{yen(quote.extraPassengers)}</KV>}
            </dl>
            <div className="mt-1 flex items-baseline justify-between border-t pt-3">
              <span className="font-bold">お支払い合計</span>
              <span className="text-2xl font-bold tabular-nums">{yen(quote.total)}</span>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">税込。高速料金・待機料金は発生しません。</p>
          </section>

          <section className="rounded-xl bg-muted p-4 text-sm leading-relaxed">
            <p className="font-bold">この送迎の運行について</p>
            <p className="mt-1 text-muted-foreground">運行主体：{operator.name}<br />地方シャトルは予約・配車管理を支援するプラットフォームです。</p>
            <p className="mt-3 font-bold">キャンセルについて</p>
            <p className="mt-1 text-muted-foreground">乗車の24時間前まで無料。それ以降は運賃の50%をいただきます。</p>
          </section>

          <label className="flex items-start gap-3 text-sm">
            <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-5 w-5 accent-[hsl(158_48%_22%)]" />
            <span>上記の内容と、運行事業者が予約を承認した時点で確定することに同意します。</span>
          </label>

          {error && (
            <Alert tone="error" title={error.title}>
              {error.message}
              {error.code === 'slot_full' && <Button size="sm" variant="outline" className="mt-2 bg-card" onClick={() => nav('/book/datetime')}>別の時間を選ぶ</Button>}
              {error.code === 'payment_failed' && <Button size="sm" variant="outline" className="mt-2 bg-card" onClick={() => { patch({ payment: 'onsite' }); setError(null) }}>現地払いに変更する</Button>}
            </Alert>
          )}
        </div>
      </div>

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div>
            <p className="text-xs text-muted-foreground">お支払い合計</p>
            <p className="text-xl font-bold tabular-nums">{yen(quote.total)}</p>
          </div>
          <Button size="lg" disabled={!agree} loading={busy} onClick={submit} className="min-w-44">{busy ? '予約しています' : '予約を申し込む'}</Button>
        </div>
      </div>
    </div>
  )
}
