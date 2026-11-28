import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, MapPin } from 'lucide-react'
import { useDb } from '@/services/db'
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
  const [cat, setCat] = useState<'all' | PlaceCategory>('all')
  const list = places.filter((p) => p.category !== 'station' && (cat === 'all' || p.category === cat))
  return (
    <div className="px-4 pt-6 sm:px-8">
      <h1 className="text-xl font-bold">スポットを探す</h1>
      <p className="mb-4 text-sm text-muted-foreground">観光地・飲食店・宿泊施設（サンプル）</p>
      <div className="mb-4 flex gap-1.5 overflow-x-auto">
        {(['all', 'sightseeing', 'restaurant', 'lodging'] as const).map((c) => (
          <button key={c} onClick={() => setCat(c)} className={cn('shrink-0 rounded-full border px-4 py-2 text-sm', cat === c ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted')}>
            {c === 'all' ? 'すべて' : CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3">
        {list.map((p) => (
          <li key={p.id}>
            <Link to={`/spots/${p.id}`} className="group block">
              <div className="aspect-[4/3] overflow-hidden rounded-xl"><SceneImage kind={p.scene} photoUrl={p.photoUrl} alt={p.name} className="transition-transform duration-300 group-hover:scale-105" /></div>
              <p className="mt-2 text-xs text-muted-foreground">{CATEGORY_LABEL[p.category]}・{areas.find((a) => a.id === p.areaId)?.name}</p>
              <p className="font-bold leading-snug">{p.name}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function SpotDetail() {
  const { id } = useParams()
  const { places, areas } = useDb()
  const { patch } = useDraft()
  const nav = useNavigate()
  const p = places.find((x) => x.id === id)
  if (!p) return <div className="p-8 text-center text-muted-foreground">スポットが見つかりません。</div>
  const area = areas.find((a) => a.id === p.areaId)!
  const origin = places.find((x) => x.id === 'p-ohara-st')!
  const q = calcFare(origin, p, 2)
  return (
    <div className="pb-28 md:pb-10">
      <div className="relative md:mt-4 md:overflow-hidden md:rounded-2xl">
        <div className="aspect-[16/10] sm:aspect-[16/7]"><SceneImage kind={p.scene} photoUrl={p.photoUrl} alt={p.name} /></div>
        <button onClick={() => nav(-1)} aria-label="戻る" className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/90"><ArrowLeft className="h-5 w-5" /></button>
      </div>
      <div className="px-4 pt-5 sm:px-8">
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
        <div className="mx-auto max-w-5xl px-4 py-3 sm:px-8 md:py-0">
          <Button size="lg" className="w-full md:w-auto md:px-10" onClick={() => { patch({ destinationId: p.id, pickupId: p.category === 'station' ? p.id : 'p-ohara-st', time: undefined }); nav('/book/route') }}>ここへ行く送迎を予約する</Button>
        </div>
      </div>
    </div>
  )
}
