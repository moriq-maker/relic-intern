import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Clock, MapPin } from 'lucide-react'
import { useDb } from '@/services/db'
import { SpotCard } from '@/components/tourist/SpotCard'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SceneImage } from '@/components/common/SceneImage'
import { MockMap } from '@/components/common/MockMap'
import { CATEGORY_LABEL, calcFare } from '@/lib/domain'
import { yen } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { PlaceCategory } from '@/types'
import { useDraft } from './draft'

export function SpotList() {
  const { places, areas } = useDb()
  const [params, setParams] = useSearchParams()
  const type = (params.get('type') ?? 'all') as 'all' | PlaceCategory
  const q = params.get('q') ?? ''
  const tabs: ['all' | PlaceCategory, string][] = [['all', 'すべて'], ['sightseeing', '観光スポット'], ['lodging', '宿'], ['restaurant', '飲食']]
  const list = places.filter((p) => p.category !== 'station' && (type === 'all' || p.category === type) && (!q || [p.name, p.description, ...p.tags].join(' ').includes(q)))
  const set = (k: string, v: string) => { const n = new URLSearchParams(params); v ? n.set(k, v) : n.delete(k); setParams(n, { replace: true }) }
  return (
    <div className="px-4 pt-5">
      <h1 className="text-xl font-bold lg:text-2xl">宿・観光スポットを探す</h1>
      <p className="mb-4 mt-1.5 text-sm text-muted-foreground">いすみ市に実在するスポット・宿・お店です。気になる場所から送迎を予約できます（各施設との提携はなく、営業状況・料金・空室はデモ用です）。</p>
      <input value={q} onChange={(e) => set('q', e.target.value)} placeholder="名前・キーワードで絞り込み" aria-label="キーワード" className="mb-3 h-11 w-full rounded-md border border-input px-3 text-sm lg:max-w-md" />
      <div role="tablist" className="mb-4 flex border-b">
        {tabs.map(([k, label]) => (
          <button key={k} role="tab" aria-selected={type === k} onClick={() => set('type', k === 'all' ? '' : k)}
            className={cn('-mb-px border-b-[3px] px-4 py-2.5 text-sm font-bold', type === k ? 'border-accent text-foreground' : 'border-transparent text-muted-foreground')}>{label}</button>
        ))}
      </div>
      <p className="mb-3 text-xs text-muted-foreground">{list.length}件</p>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
        {list.map((p) => (
          <li key={p.id}>
            <SpotCard place={p} className="h-full" />
            <span className="sr-only">{areas.find((a) => a.id === p.areaId)?.name}</span>
          </li>
        ))}
      </ul>
      {list.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">該当するスポットがありません。</p>}
    </div>
  )
}

export function SpotDetail() {
  const { id } = useParams()
  const { places, areas } = useDb()
  const { patch, patchStay } = useDraft()
  const nav = useNavigate()
  const p = places.find((x) => x.id === id)
  if (!p) return <div className="p-8 text-center text-muted-foreground">スポットが見つかりません。</div>
  const area = areas.find((a) => a.id === p.areaId)!
  const origin = places.find((x) => x.id === 'p-ohara-st')!
  const q = calcFare(origin, p, 2)
  return (
    <div className="pb-28 md:pb-10">
      <div className="relative md:mt-4 md:overflow-hidden md:rounded-md">
        <div className="aspect-[16/10] sm:aspect-[16/7]"><SceneImage kind={p.scene} photoUrl={p.photoUrl} alt={p.name} /></div>
        <button onClick={() => nav(-1)} aria-label="戻る" className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90"><ArrowLeft className="h-5 w-5" /></button>
      </div>
      <div className="px-4 pt-5">
        <div className="flex flex-wrap items-center gap-2"><Badge tone="green">{CATEGORY_LABEL[p.category]}</Badge>{p.tags.map((t) => <Badge key={t}>{t}</Badge>)}</div>
        <h1 className="mt-2 text-2xl font-bold">{p.name}</h1>
        <p className="mt-3 leading-relaxed">{p.description}</p>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex gap-2"><MapPin className="mt-0.5 h-4 w-4 text-muted-foreground" /><span>{area.name}・{p.address}</span></div>
          {p.stayMinutes && <div className="flex gap-2"><Clock className="mt-0.5 h-4 w-4 text-muted-foreground" /><span>滞在の目安 {p.stayMinutes}分</span></div>}
        </dl>
        <MockMap places={places} to={p} from={origin} showAll={false} className="mt-5 aspect-[16/9]" />
        <p className="mt-3 text-sm text-muted-foreground">大原駅から2名で乗車した場合の目安：<b className="text-foreground">{yen(q.total)}</b>（約{q.minutes}分）</p>
      </div>
      <div className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t bg-card md:static md:mt-6 md:border-0 md:bg-transparent">
        <div className="mx-auto max-w-5xl px-4 py-3 md:py-0">
          <div className="flex flex-col gap-2 md:flex-row">
            {p.category === 'lodging' && <Button variant="accent" size="lg" className="w-full font-bold md:w-auto md:px-10" onClick={() => { patchStay({ lodgingId: p.id, outings: [], arrivalTime: undefined, departTime: undefined }); patch({ mode: 'stay' }); nav('/book/stay') }}>この宿に宿泊して送迎を予約</Button>}
            <Button variant={p.category === 'lodging' ? 'outline' : 'accent'} size="lg" className={p.category === 'lodging' ? 'w-full border-primary font-bold text-primary md:w-auto md:px-10' : 'w-full font-bold md:w-auto md:px-10'} onClick={() => { patch({ mode: 'oneway', destinationId: p.id, pickupId: p.category === 'station' ? p.id : 'p-ohara-st', time: undefined }); nav('/book/datetime') }}>{p.category === 'lodging' ? '送迎のみ予約（日帰り）' : 'ここへ行く送迎を予約（日帰り）'}</Button>
          </div>
        </div>
      </div>
    </div>
  )
}
