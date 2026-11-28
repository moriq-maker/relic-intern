import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpDown, MapPin } from 'lucide-react'
import { useDb } from '@/services/db'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { MockMap } from '@/components/common/MockMap'
import { Stepper } from '@/components/common/misc'
import { SceneImage } from '@/components/common/SceneImage'
import { FieldRow } from '@/components/tourist/FieldRow'
import { calcFare } from '@/lib/domain'
import { yen } from '@/lib/format'
import type { Place } from '@/types'
import { useDraft } from './draft'
import { PlacePickerDialog } from './PlacePicker'

export const BOOK_STEPS = ['行き先', '日時・人数', '確認・お支払い']

export default function BookRoute() {
  const { places, areas } = useDb()
  const { draft, patch } = useDraft()
  const nav = useNavigate()
  const [picker, setPicker] = useState<null | 'from' | 'to'>(null)
  const from = places.find((p) => p.id === draft.pickupId)
  const to = places.find((p) => p.id === draft.destinationId)
  const recommended = places.filter((p) => p.recommended && p.id !== draft.pickupId && p.category !== 'station')

  const quote = useMemo(() => (from && to ? calcFare(from, to, draft.passengers) : null), [from, to, draft.passengers])
  const fromArea = areas.find((a) => a.id === from?.areaId)
  const same = from && to && from.id === to.id
  const inactive = fromArea && fromArea.status !== 'active'
  const ready = !!from && !!to && !same && !inactive
  const choose = (p: Place) => patch(picker === 'from' ? { pickupId: p.id, time: undefined } : { destinationId: p.id })

  return (
    <div className="px-4 pb-32 pt-5">
      <Stepper steps={BOOK_STEPS} current={0} />
      <h1 className="mb-1 mt-6 text-xl font-bold">どこからどこへ行きますか？</h1>
      <p className="mb-4 text-sm text-muted-foreground">観光スポット・宿・飲食店・駅から選べます。宿泊の場合は、トップの「宿泊」から予約できます。</p>

      <div className="grid gap-5 lg:grid-cols-[400px_1fr]">
        <div>
          <div className="relative space-y-2.5">
            <FieldRow icon={<MapPin />} label="出発地" onClick={() => setPicker('from')}>{from?.name ?? <span className="text-muted-foreground">選択してください</span>}</FieldRow>
            <FieldRow icon={<MapPin />} label="目的地" onClick={() => setPicker('to')}>{to?.name ?? <span className="text-muted-foreground">観光スポット・宿を選ぶ</span>}</FieldRow>
            <button onClick={() => patch({ pickupId: draft.destinationId, destinationId: draft.pickupId })} disabled={!from && !to} aria-label="出発地と目的地を入れ替える"
              className="absolute right-3 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border bg-card hover:bg-muted disabled:opacity-40"><ArrowUpDown className="h-4 w-4" /></button>
          </div>
          <div className="mt-3 space-y-2">
            {same && <Alert tone="error">出発地と目的地が同じです。別の場所を選んでください。</Alert>}
            {inactive && <Alert tone="warning" title="このエリアは準備中です">{fromArea?.name}は現在、運行開始に向けて準備中のため予約できません。</Alert>}
            {quote && quote.km < 0.4 && !same && <Alert tone="info">2地点がとても近い距離です。徒歩での移動も便利かもしれません。</Alert>}
          </div>
          {!to && (
            <div className="mt-5">
              <p className="mb-2 text-sm font-bold">おすすめの目的地</p>
              <ul className="space-y-1">
                {recommended.slice(0, 5).map((p) => (
                  <li key={p.id}><button onClick={() => patch({ destinationId: p.id })} className="flex w-full items-center gap-3 rounded-md p-2 text-left hover:bg-muted"><div className="h-11 w-11 shrink-0 overflow-hidden rounded"><SceneImage kind={p.scene} photoUrl={p.photoUrl} /></div><span className="font-medium">{p.name}</span></button></li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <MockMap places={places} from={from} to={to} className="aspect-[4/3] lg:aspect-auto lg:min-h-[340px]" onPick={(p) => (!from ? patch({ pickupId: p.id }) : patch({ destinationId: p.id }))} />
      </div>

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t bg-card">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-3">
          <div>
            <p className="text-xs text-muted-foreground">運賃の目安（{draft.passengers}名・片道）</p>
            <p className="text-xl font-bold tabular-nums">{quote && ready ? yen(quote.total) : '—'}<span className="ml-2 text-xs font-normal text-muted-foreground">{quote && ready ? `約${quote.minutes}分・${quote.km.toFixed(1)}km` : ''}</span></p>
          </div>
          <Button variant="accent" size="lg" disabled={!ready} onClick={() => { patch({ mode: 'oneway' }); nav('/book/datetime') }} className="min-w-40 font-bold">日時を選ぶ</Button>
        </div>
      </div>

      <PlacePickerDialog open={picker !== null} onOpenChange={(v) => !v && setPicker(null)} title={picker === 'from' ? '出発地を選ぶ' : '目的地を選ぶ'}
        selectedId={picker === 'from' ? draft.pickupId : draft.destinationId} disabledId={picker === 'from' ? draft.destinationId : draft.pickupId}
        only={picker === 'to' ? ['sightseeing', 'lodging', 'restaurant'] : undefined} onSelect={choose} />
    </div>
  )
}
