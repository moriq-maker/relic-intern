import { useMemo } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { ArrowLeft, Minus, Plus, Users } from 'lucide-react'
import { useDb } from '@/services/db'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Field, Select, Textarea } from '@/components/ui/form'
import { LegTime } from '@/components/tourist/LegTime'
import { returnTimeOk } from '@/lib/legs'
import { Stepper } from '@/components/common/misc'
import { calcFare, listSlots, type Slot } from '@/lib/domain'
import { addDays, formatDate, toISODate, parseISODate, yen } from '@/lib/format'
import { cn } from '@/lib/utils'
import { useDraft } from './draft'
import { BOOK_STEPS } from './BookRoute'

const WD = ['日', '月', '火', '水', '木', '金', '土']

const slotLabel: Record<Slot['status'], string> = { available: '空きあり', few: '残りわずか', full: '満席', soon: '受付終了', closed: '休運' }

export default function BookDateTime() {
  const db = useDb()
  const { draft, patch } = useDraft()
  const nav = useNavigate()
  const from = db.places.find((p) => p.id === draft.pickupId)
  const to = db.places.find((p) => p.id === draft.destinationId)
  const area = db.areas.find((a) => a.id === from?.areaId)

  const days = useMemo(() => Array.from({ length: 14 }, (_, i) => toISODate(addDays(new Date(), i))), [])
  const slots = useMemo(() => (area ? listSlots(db, area, draft.date, draft.passengers) : []), [db, area, draft.date, draft.passengers])
  const nextAvailable = useMemo(() => {
    if (!area) return undefined
    return days.find((d) => d > draft.date && listSlots(db, area, d, draft.passengers).some((s) => s.status === 'available' || s.status === 'few'))
  }, [db, area, days, draft.date, draft.passengers])

  if (!from || !to || !area) return <Navigate to="/book/route" replace />

  const quote = calcFare(from, to, draft.passengers)
  const bookable = slots.filter((s) => s.status === 'available' || s.status === 'few')
  const dayClosed = slots.length > 0 && slots.every((s) => s.status === 'closed')
  const dayFull = !dayClosed && slots.length > 0 && bookable.length === 0
  const selected = slots.find((s) => s.time === draft.time)
  const slotOk = selected && (selected.status === 'available' || selected.status === 'few')
  const returnDate = draft.returnDate && draft.returnDate >= draft.date ? draft.returnDate : draft.date
  const returnOk = !draft.returnEnabled || returnTimeOk({ date: draft.date, time: draft.time, returnDate, returnTime: draft.returnTime })
  const sameDay = returnDate === draft.date
  const returnDays = Array.from({ length: 4 }, (_, i) => toISODate(addDays(parseISODate(draft.date), i)))
  const valid = slotOk && returnOk
  const total = quote.total * (draft.returnEnabled ? 2 : 1)

  return (
    <div className="px-4 pb-32 pt-5">
      <Stepper steps={BOOK_STEPS} current={1} />
      <button onClick={() => nav('/book/route')} className="mt-5 flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />行き先を変更する
      </button>
      <p className="mt-2 rounded-lg bg-muted px-3 py-2 text-sm"><b>{from.name}</b> → <b>{to.name}</b></p>

      <h2 className="mb-2 mt-6 font-bold">乗車日</h2>
      <ul className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0" role="listbox" aria-label="乗車日">
        {days.map((d) => {
          const dt = parseISODate(d)
          const wd = dt.getDay()
          const closed = area.closedWeekdays.includes(wd)
          const active = d === draft.date
          return (
            <li key={d} className="shrink-0">
              <button
                role="option"
                aria-selected={active}
                onClick={() => patch({ date: d, time: undefined, returnTime: undefined, returnDate: draft.returnDate && draft.returnDate < d ? undefined : draft.returnDate })}
                className={cn(
                  'flex h-[72px] w-14 flex-col items-center justify-center rounded-xl border text-sm',
                  active ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted',
                  closed && !active && 'opacity-50',
                )}
              >
                <span className={cn('text-[11px]', !active && wd === 0 && 'text-destructive', !active && wd === 6 && 'text-sky-700')}>{WD[wd]}</span>
                <span className="text-lg font-bold leading-tight">{dt.getDate()}</span>
                <span className="text-[10px]">{closed ? '休運' : `${dt.getMonth() + 1}月`}</span>
              </button>
            </li>
          )
        })}
      </ul>

      <h2 className="mb-2 mt-5 font-bold">ご利用人数</h2>
      <div className="flex items-center gap-4">
        <div className="inline-flex items-center rounded-xl border bg-card">
          <button aria-label="人数を減らす" disabled={draft.passengers <= 1} onClick={() => patch({ passengers: draft.passengers - 1, time: undefined })} className="flex h-12 w-12 items-center justify-center disabled:opacity-30"><Minus className="h-4 w-4" /></button>
          <span className="flex w-16 items-center justify-center gap-1.5 text-lg font-bold"><Users className="h-4 w-4 text-muted-foreground" />{draft.passengers}</span>
          <button aria-label="人数を増やす" disabled={draft.passengers >= 6} onClick={() => patch({ passengers: draft.passengers + 1, time: undefined })} className="flex h-12 w-12 items-center justify-center disabled:opacity-30"><Plus className="h-4 w-4" /></button>
        </div>
        <p className="text-xs text-muted-foreground">最大6名まで。3名以上は人数に応じた加算があります。</p>
      </div>

      <h2 className="mb-2 mt-6 flex items-baseline justify-between font-bold">
        乗車時間
        <span className="text-xs font-normal text-muted-foreground">運行時間 {area.serviceStart}〜{area.serviceEnd}</span>
      </h2>
      {dayClosed && <Alert tone="warning" title="この日は運休日です" className="mb-3">{area.name}の定休日のため、予約できません。別の日をお選びください。</Alert>}
      {dayFull && (
        <Alert tone="warning" title="この日は満席です" className="mb-3" action={nextAvailable ? <Button size="sm" variant="outline" onClick={() => patch({ date: nextAvailable, time: undefined })}>次の空き日へ</Button> : undefined}>
          ご希望の人数で空いている時間がありません。{nextAvailable ? '空きのある日をご案内します。' : '別の日をお試しください。'}
        </Alert>
      )}
      {!dayClosed && !dayFull && slots.every((s) => s.status === 'soon') && <Alert tone="info" className="mb-3">運行の2時間前を過ぎているため、この日の予約は締め切られています。</Alert>}
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {slots.map((s) => {
          const ok = s.status === 'available' || s.status === 'few'
          const active = draft.time === s.time
          return (
            <button
              key={s.time}
              disabled={!ok}
              aria-pressed={active}
              onClick={() => patch({ time: s.time })}
              className={cn(
                'flex h-16 flex-col items-center justify-center rounded-lg border',
                active ? 'border-primary bg-primary text-primary-foreground' : ok ? 'bg-card hover:border-primary' : 'bg-muted/60 text-muted-foreground',
              )}
            >
              <span className={cn('text-base font-bold tabular-nums', !ok && 'line-through decoration-1')}>{s.time}</span>
              <span className={cn('text-[11px]', !active && s.status === 'few' && 'font-bold text-accent', !active && s.status === 'full' && 'font-bold text-destructive')}>{slotLabel[s.status]}</span>
            </button>
          )
        })}
      </div>

      <label className="mt-6 flex items-center gap-2 text-sm font-bold"><input type="checkbox" checked={draft.returnEnabled} onChange={(e) => patch({ returnEnabled: e.target.checked, returnTime: undefined })} className="h-5 w-5 accent-[hsl(174_82%_30%)]" />帰りの送迎も予約する（往復）</label>
      {draft.returnEnabled && (
        <div className="mt-3 rounded-md border bg-muted/50 p-3">
          <Field label="帰りの日">
            <Select id="return-date" value={returnDate} onChange={(e) => patch({ returnDate: e.target.value, returnTime: undefined })}>
              {returnDays.map((d, i) => <option key={d} value={d}>{formatDate(d)}{i === 0 ? '（日帰り・同じ日）' : `（${i}泊後）`}</option>)}
            </Select>
          </Field>
          <Field className="mt-3" label={`帰り：${to.name} → ${from.name} の乗車時刻`} hint={sameDay ? '同じ日の帰りは、行きの出発から1時間以上あけて選んでください。' : '宿泊の場合は、翌日以降の朝などの時刻を選べます。'}>
            <LegTime id="return-time" placeId={to.id} date={returnDate} passengers={draft.passengers} value={draft.returnTime} onChange={(t) => patch({ returnTime: t })} />
          </Field>
          {draft.returnTime && draft.time && !returnOk && <p className="mt-2 text-xs font-bold text-destructive">同じ日の帰りは、行きの出発より1時間以上後にしてください。</p>}
        </div>
      )}

      <h2 className="mb-2 mt-6 font-bold">ドライバーへの連絡事項<span className="ml-1.5 text-xs font-normal text-muted-foreground">任意</span></h2>
      <Textarea value={draft.note} onChange={(e) => patch({ note: e.target.value })} placeholder="例：大きな荷物があります／ベビーカーを使用します" maxLength={200} />

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t bg-card">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3">
          <div>
            <p className="text-xs text-muted-foreground">{valid ? `${draft.date.slice(5).replace('-', '/')} ${draft.time}・${draft.passengers}名` : '日時を選択してください'}</p>
            <p className="text-xl font-bold tabular-nums">{yen(total)}<span className="ml-1.5 text-xs font-normal text-muted-foreground">{draft.returnEnabled ? '往復' : '片道'}</span></p>
          </div>
          <Button variant="accent" size="lg" disabled={!valid} onClick={() => nav('/book/confirm')} className="min-w-40 font-bold">確認へ進む</Button>
        </div>
      </div>
    </div>
  )
}
