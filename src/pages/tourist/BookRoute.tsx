import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowUpDown, ChevronRight, MapPin } from 'lucide-react'
import { useDb } from '@/services/db'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { MockMap } from '@/components/common/MockMap'
import { Stepper } from '@/components/common/misc'
import { SceneImage } from '@/components/common/SceneImage'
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
  const recommended = places.filter((p) => p.recommended && p.id !== draft.pickupId)

  const quote = useMemo(() => (from && to ? calcFare(from, to, draft.passengers) : null), [from, to, draft.passengers])
  const fromArea = areas.find((a) => a.id === from?.areaId)
  const same = from && to && from.id === to.id
  const inactive = fromArea && fromArea.status !== 'active'
  const tooClose = quote && quote.km < 0.4

  const swap = () => patch({ pickupId: draft.destinationId, destinationId: draft.pickupId })
  const choose = (p: Place) => patch(picker === 'from' ? { pickupId: p.id, time: undefined } : { destinationId: p.id })
  const ready = !!from && !!to && !same && !inactive

  return (
    <div className="px-4 pb-32 pt-5 sm:px-8">
      <Stepper steps={BOOK_STEPS} current={0} />
      <h1 className="mb-1 mt-6 text-xl font-bold">どこからどこへ行きますか？</h1>
      <p className="mb-4 text-sm text-muted-foreground">駅・観光施設・飲食店・宿泊施設から選べます。</p>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <div className="relative rounded-xl border bg-card">
            <button onClick={() => setPicker('from')} className="flex w-full items-center gap-3 rounded-t-xl px-4 py-4 text-left hover:bg-muted/50">
              <span className="h-3.5 w-3.5 shrink-0 rounded-full border-[3.5px] border-primary" />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted-foreground">出発地（乗車場所）</span>
                <span className={from ? 'block truncate font-bold' : 'block text-muted-foreground'}>{from?.name ?? '選択してください'}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
            <div className="mx-4 border-t" />
            <button onClick={() => setPicker('to')} className="flex w-full items-center gap-3 rounded-b-xl px-4 py-4 text-left hover:bg-muted/50">
              <MapPin className="h-4 w-4 shrink-0 text-accent" />
              <span className="min-w-0 flex-1">
                <span className="block text-xs text-muted-foreground">目的地（降車場所）</span>
                <span className={to ? 'block truncate font-bold' : 'block text-muted-foreground'}>{to?.name ?? '選択してください'}</span>
              </span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </button>
            <button
              onClick={swap}
              disabled={!from && !to}
              aria-label="出発地と目的地を入れ替える"
              className="absolute right-12 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border bg-card hover:bg-muted disabled:opacity-40"
            >
              <ArrowUpDown className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {same && <Alert tone="error">出発地と目的地が同じです。別の場所を選んでください。</Alert>}
            {inactive && <Alert tone="warning" title="このエリアは準備中です">{fromArea?.name}は現在、運行開始に向けて準備中のため予約できません。</Alert>}
            {tooClose && !same && <Alert tone="info">2地点がとても近い距離です。徒歩での移動も便利かもしれません。</Alert>}
          </div>

          {!to && (
            <div className="mt-5">
              <p className="mb-2 text-sm font-bold">おすすめの目的地</p>
              <ul className="space-y-1">
                {recommended.slice(0, 5).map((p) => (
                  <li key={p.id}>
                    <button onClick={() => patch({ destinationId: p.id })} className="flex w-full items-center gap-3 rounded-lg p-2 text-left hover:bg-muted">
                      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-md"><SceneImage kind={p.scene} photoUrl={p.photoUrl} /></div>
                      <span className="font-medium">{p.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div>
          <MockMap places={places} from={from} to={to} className="aspect-[4/3] md:aspect-auto md:h-full md:min-h-[320px]" onPick={(p) => (!from ? patch({ pickupId: p.id }) : patch({ destinationId: p.id }))} />
        </div>
      </div>

      <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div>
            <p className="text-xs text-muted-foreground">運賃の目安（{draft.passengers}名）</p>
            <p className="text-xl font-bold tabular-nums">{quote && ready ? yen(quote.total) : '—'}<span className="ml-2 text-xs font-normal text-muted-foreground">{quote && ready ? `約${quote.minutes}分・${quote.km.toFixed(1)}km` : ''}</span></p>
          </div>
          <Button size="lg" disabled={!ready} onClick={() => nav('/book/datetime')} className="min-w-40">日時を選ぶ</Button>
        </div>
      </div>

      <PlacePickerDialog
        open={picker !== null}
        onOpenChange={(v) => !v && setPicker(null)}
        title={picker === 'from' ? '出発地を選ぶ' : '目的地を選ぶ'}
        selectedId={picker === 'from' ? draft.pickupId : draft.destinationId}
        disabledId={picker === 'from' ? draft.destinationId : draft.pickupId}
        onSelect={choose}
      />
    </div>
  )
}
