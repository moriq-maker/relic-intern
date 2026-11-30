import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BedDouble, Calendar, MapPin, Moon, Users } from 'lucide-react'
import { useDb } from '@/services/db'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Field, Select, Switch } from '@/components/ui/form'
import { Stepper } from '@/components/common/misc'
import { FieldRow } from '@/components/tourist/FieldRow'
import { LegTime } from '@/components/tourist/LegTime'
import { calcFare } from '@/lib/domain'
import { addDays, formatDate, toISODate, todayISO, yen } from '@/lib/format'
import { checkOutDate, legsComplete, stayDays, stayLegs, validateLegs, type Outing } from '@/lib/legs'
import { useDraft } from './draft'
import { PlacePickerDialog } from './PlacePicker'

export const STAY_STEPS = ['宿泊', '確認・お支払い']

export default function BookStay() {
  const { places } = useDb()
  const { draft, patch, patchStay } = useDraft()
  const nav = useNavigate()
  const s = draft.stay
  const [picker, setPicker] = useState<null | { kind: 'lodging' } | { kind: 'outing'; date: string }>(null)
  const place = (id: string) => places.find((p) => p.id === id)!
  const lodging = s.lodgingId ? place(s.lodgingId) : undefined
  const days = stayDays(s)
  const out = checkOutDate(s)
  const stations = places.filter((p) => p.category === 'station' && p.areaId !== 'a-nakagawa')

  const outingOf = (date: string): Outing => s.outings.find((o) => o.date === date) ?? { date, enabled: false }
  const setOuting = (date: string, p: Partial<Outing>) => {
    const rest = s.outings.filter((o) => o.date !== date)
    patchStay({ outings: [...rest, { ...outingOf(date), ...p }] })
  }

  const legs = useMemo(() => stayLegs(s), [s])
  const total = legs.reduce((sum, l) => sum + calcFare(place(l.pickupId), place(l.destinationId), draft.passengers).total, 0)
  const errors = useMemo(() => validateLegs(legs, place), [legs]) // eslint-disable-line react-hooks/exhaustive-deps
  const incompleteOuting = s.outings.some((o) => o.enabled && !o.destinationId)
  const ready = !!lodging && legsComplete(legs) && errors.length === 0 && !incompleteOuting

  return (
    <div className="px-4 pb-32 pt-5">
      <Stepper steps={STAY_STEPS} current={0} />
      <h1 className="mb-1 mt-6 text-xl font-bold">宿泊の送迎を予約</h1>
      <p className="mb-5 text-sm text-muted-foreground">宿に着く時刻、滞在中のお出かけ、帰る時刻をまとめて決められます。</p>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-5">
          <section className="space-y-2.5">
            <h2 className="font-bold">1. 宿泊先・日程</h2>
            <FieldRow icon={<BedDouble />} label="宿泊先" onClick={() => setPicker({ kind: 'lodging' })} invalid={!lodging}>{lodging?.name ?? <span className="text-muted-foreground">宿を選ぶ</span>}</FieldRow>
            <FieldRow icon={<Calendar />} label="到着日"><span className="flex items-center gap-2"><input type="date" min={todayISO()} max={toISODate(addDays(new Date(), 60))} value={s.checkIn} onChange={(e) => e.target.value && patchStay({ checkIn: e.target.value, outings: [], arrivalTime: undefined, departTime: undefined })} className="min-w-0 flex-1 bg-transparent" /><span className="shrink-0 text-xs font-bold text-primary">{formatDate(s.checkIn)}</span></span></FieldRow>
            <FieldRow icon={<Moon />} label="泊数"><select value={s.nights} onChange={(e) => patchStay({ nights: Number(e.target.value), outings: [], departTime: undefined })} className="w-full bg-transparent">{[1, 2, 3].map((n) => <option key={n} value={n}>{n}泊（{formatDate(checkOutDate({ checkIn: s.checkIn, nights: n }))}まで）</option>)}</select></FieldRow>
            <FieldRow icon={<Users />} label="人数"><select value={draft.passengers} onChange={(e) => patch({ passengers: Number(e.target.value) })} className="w-full bg-transparent">{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}名</option>)}</select></FieldRow>
          </section>

          <section>
            <h2 className="mb-2 font-bold">2. 宿に着く時刻（{formatDate(s.checkIn)}）</h2>
            <Field label="乗車する駅">
              <Select value={s.stationId} onChange={(e) => patchStay({ stationId: e.target.value, arrivalTime: undefined, departTime: undefined })}>{stations.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</Select>
            </Field>
            <Field label={`${place(s.stationId).name} の出発時刻（宿へ向かう）`} className="mt-3" hint="宿に着くのは、この約20〜30分後が目安です。">
              <LegTime id="arrival-time" placeId={s.stationId} date={s.checkIn} passengers={draft.passengers} value={s.arrivalTime} onChange={(t) => patchStay({ arrivalTime: t })} />
            </Field>
          </section>
        </div>

        <div className="space-y-5">
          <section>
            <h2 className="mb-1 font-bold">3. 滞在中のお出かけ</h2>
            <p className="mb-3 text-xs text-muted-foreground">出かける日だけオンにしてください。「宿を出る時刻」と「宿に戻る時刻（目的地での迎え）」を決められます。</p>
            <ul className="space-y-3">
              {days.map((d) => {
                const o = outingOf(d)
                const dest = o.destinationId ? place(o.destinationId) : undefined
                return (
                  <li key={d} className="rounded-md border bg-card p-3">
                    <div className="flex items-center justify-between">
                      <p className="font-bold">{formatDate(d)}<span className="ml-2 text-xs font-normal text-muted-foreground">{d === s.checkIn ? 'チェックイン日' : d === out ? 'チェックアウト日' : '滞在中'}</span></p>
                      <label className="flex items-center gap-2 text-sm">お出かけする<Switch checked={o.enabled} label={`${d}にお出かけする`} onChange={(v) => setOuting(d, { enabled: v })} /></label>
                    </div>
                    {o.enabled && (
                      <div className="mt-3 space-y-3">
                        <FieldRow icon={<MapPin />} label="行き先" onClick={() => setPicker({ kind: 'outing', date: d })} invalid={!dest}>{dest?.name ?? <span className="text-muted-foreground">観光スポットなどを選ぶ</span>}</FieldRow>
                        {dest && lodging && (
                          <div className="grid gap-3 sm:grid-cols-2">
                            <Field label="宿を出る時刻"><LegTime placeId={lodging.id} date={d} passengers={draft.passengers} value={o.outTime} onChange={(t) => setOuting(d, { outTime: t })} /></Field>
                            <Field label="宿に戻る時刻（迎え）"><LegTime placeId={dest.id} date={d} passengers={draft.passengers} value={o.backTime} onChange={(t) => setOuting(d, { backTime: t })} /></Field>
                          </div>
                        )}
                      </div>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>

          <section>
            <h2 className="mb-2 font-bold">4. 帰る時刻（{formatDate(out)}）</h2>
            {lodging ? (
              <Field label={`${lodging.name} の出発時刻（${place(s.stationId).name}へ）`}>
                <LegTime id="depart-time" placeId={lodging.id} date={out} passengers={draft.passengers} value={s.departTime} onChange={(t) => patchStay({ departTime: t })} />
              </Field>
            ) : <p className="text-sm text-muted-foreground">宿泊先を選ぶと入力できます。</p>}
          </section>
        </div>
      </div>

      {errors.length > 0 && <Alert tone="error" title="時刻を確認してください" className="mt-5">{errors.map((e) => <p key={e}>{e}</p>)}</Alert>}

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t bg-card">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3">
          <div>
            <p className="text-xs text-muted-foreground">送迎{legs.length}件の合計（{draft.passengers}名）</p>
            <p className="text-xl font-bold tabular-nums">{lodging ? yen(total) : '—'}</p>
          </div>
          <Button variant="accent" size="lg" disabled={!ready} onClick={() => { patch({ mode: 'stay' }); nav('/book/confirm') }} className="min-w-40 font-bold">確認へ進む</Button>
        </div>
      </div>

      <PlacePickerDialog open={picker?.kind === 'lodging'} onOpenChange={(v) => !v && setPicker(null)} title="宿泊先を選ぶ" selectedId={s.lodgingId} only={['lodging']}
        onSelect={(p) => patchStay({ lodgingId: p.id, arrivalTime: undefined, departTime: undefined, outings: s.outings.map((o) => ({ ...o, outTime: undefined, backTime: undefined })) })} />
      <PlacePickerDialog open={picker?.kind === 'outing'} onOpenChange={(v) => !v && setPicker(null)} title="お出かけ先を選ぶ" only={['sightseeing', 'restaurant']} disabledId={s.lodgingId}
        onSelect={(p) => picker?.kind === 'outing' && setOuting(picker.date, { destinationId: p.id, outTime: undefined, backTime: undefined })} />
    </div>
  )
}
