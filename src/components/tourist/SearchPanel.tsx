import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { BedDouble, Calendar, Flag, MapPin, Moon, Users } from 'lucide-react'
import { useDb } from '@/services/db'
import { Button } from '@/components/ui/button'
import { FieldRow } from '@/components/tourist/FieldRow'
import { PlacePickerDialog } from '@/pages/tourist/PlacePicker'
import { useDraft } from '@/pages/tourist/draft'
import { addDays, formatDate, toISODate } from '@/lib/format'
import { cn } from '@/lib/utils'
import { checkOutDate } from '@/lib/legs'

const dateRange = () => ({ min: toISODate(new Date()), max: toISODate(addDays(new Date(), 60)) })

/** トップの検索フォーム（日帰り / 宿泊） */
export function SearchPanel({ className }: { className?: string }) {
  const { places } = useDb()
  const { draft, patch, patchStay } = useDraft()
  const nav = useNavigate()
  const [tab, setTab] = useState<'oneway' | 'stay'>('oneway')
  const [picker, setPicker] = useState<null | 'from' | 'to' | 'lodging'>(null)
  const [tried, setTried] = useState(false)
  const { min, max } = dateRange()
  const from = places.find((p) => p.id === draft.pickupId)
  const to = places.find((p) => p.id === draft.destinationId)
  const lodging = places.find((p) => p.id === draft.stay.lodgingId)

  const go = () => {
    setTried(true)
    if (tab === 'oneway') {
      if (!from || !to) return
      patch({ mode: 'oneway', time: undefined, returnTime: undefined })
      nav('/book/datetime')
    } else {
      if (!lodging) return
      patch({ mode: 'stay' })
      nav('/book/stay')
    }
  }

  return (
    <div className={cn('bg-card', className)}>
      <div role="tablist" className="grid grid-cols-2 border-b">
        {([['oneway', '日帰り'], ['stay', '宿泊']] as const).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => { setTab(k); setTried(false) }}
            className={cn('-mb-px border-b-[3px] py-3 text-sm font-bold', tab === k ? 'border-accent text-foreground' : 'border-transparent text-muted-foreground')}>{label}</button>
        ))}
      </div>
      <div className="space-y-2.5 p-4">
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground"><Flag className="h-3.5 w-3.5" />{tab === 'oneway' ? '日帰りの送迎を検索（往復も予約できます）' : '宿泊中の外出も、まとめて予約'}</p>
        {tab === 'oneway' ? (
          <>
            <FieldRow icon={<MapPin />} label="出発地" onClick={() => setPicker('from')} invalid={tried && !from}>{from?.name ?? <span className="text-muted-foreground">選択してください</span>}</FieldRow>
            <FieldRow icon={<MapPin />} label="目的地" onClick={() => setPicker('to')} invalid={tried && !to}>{to?.name ?? <span className="text-muted-foreground">観光スポット・宿を選ぶ</span>}</FieldRow>
            <FieldRow icon={<Calendar />} label="乗車日"><span className="flex items-center gap-2"><input type="date" min={min} max={max} value={draft.date} onChange={(e) => patch({ date: e.target.value || draft.date, time: undefined })} className="min-w-0 flex-1 bg-transparent" /><span className="shrink-0 text-xs font-bold text-primary">{formatDate(draft.date)}</span></span></FieldRow>
            <FieldRow icon={<Users />} label="人数"><select value={draft.passengers} onChange={(e) => patch({ passengers: Number(e.target.value), time: undefined })} className="w-full bg-transparent">{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}名</option>)}</select></FieldRow>
            <label className="flex min-h-11 items-center gap-2.5 text-sm"><input type="checkbox" checked={draft.returnEnabled} onChange={(e) => patch({ returnEnabled: e.target.checked })} className="h-5 w-5 accent-primary" />帰りの送迎も予約する（往復）</label>
          </>
        ) : (
          <>
            <FieldRow icon={<BedDouble />} label="宿泊先" onClick={() => setPicker('lodging')} invalid={tried && !lodging}>{lodging?.name ?? <span className="text-muted-foreground">宿を選ぶ</span>}</FieldRow>
            <FieldRow icon={<Calendar />} label="到着日"><span className="flex items-center gap-2"><input type="date" min={min} max={max} value={draft.stay.checkIn} onChange={(e) => patchStay({ checkIn: e.target.value || draft.stay.checkIn, outings: [] })} className="min-w-0 flex-1 bg-transparent" /><span className="shrink-0 text-xs font-bold text-primary">{formatDate(draft.stay.checkIn)}</span></span></FieldRow>
            <FieldRow icon={<Moon />} label="泊数"><select value={draft.stay.nights} onChange={(e) => patchStay({ nights: Number(e.target.value), outings: [] })} className="w-full bg-transparent">{[1, 2, 3].map((n) => <option key={n} value={n}>{n}泊（{checkOutDate({ checkIn: draft.stay.checkIn, nights: n }).slice(5).replace('-', '/')}まで）</option>)}</select></FieldRow>
            <FieldRow icon={<Users />} label="人数"><select value={draft.passengers} onChange={(e) => patch({ passengers: Number(e.target.value) })} className="w-full bg-transparent">{[1, 2, 3, 4, 5, 6].map((n) => <option key={n} value={n}>{n}名</option>)}</select></FieldRow>
            <p className="pt-1 text-xs leading-relaxed text-muted-foreground">次の画面で、宿に着く時刻・お出かけの時刻・帰る時刻を決められます。</p>
          </>
        )}
        {tried && ((tab === 'oneway' && (!from || !to)) || (tab === 'stay' && !lodging)) && <p className="text-xs font-bold text-destructive">赤い枠の項目を選んでください。</p>}
        <Button variant="accent" size="lg" className="mt-1 h-12 w-full text-base font-bold" onClick={go}>{tab === 'oneway' ? '空き状況を検索' : '宿泊の送迎を予約する'}</Button>
        <Button variant="outline" size="lg" className="h-11 w-full border-primary text-sm font-bold text-primary hover:bg-primary-soft" onClick={() => nav(tab === 'oneway' ? '/book/route' : '/spots?type=lodging')}>
          {tab === 'oneway' ? '地図やおすすめから行き先を選ぶ' : '宿を探す'}
        </Button>
      </div>

      <PlacePickerDialog open={picker === 'from'} onOpenChange={(v) => !v && setPicker(null)} title="出発地を選ぶ" selectedId={draft.pickupId} disabledId={draft.destinationId} onSelect={(p) => patch({ pickupId: p.id, time: undefined })} />
      <PlacePickerDialog open={picker === 'to'} onOpenChange={(v) => !v && setPicker(null)} title="目的地を選ぶ" selectedId={draft.destinationId} disabledId={draft.pickupId} only={['sightseeing', 'lodging', 'restaurant']} onSelect={(p) => patch({ destinationId: p.id })} />
      <PlacePickerDialog open={picker === 'lodging'} onOpenChange={(v) => !v && setPicker(null)} title="宿泊先を選ぶ" selectedId={draft.stay.lodgingId} only={['lodging']} onSelect={(p) => patchStay({ lodgingId: p.id })} />
    </div>
  )
}
