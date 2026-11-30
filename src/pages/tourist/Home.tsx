import { Link } from 'react-router-dom'
import { BedDouble, ChevronRight, Clock, Landmark, Utensils } from 'lucide-react'
import { useDb } from '@/services/db'
import { HERO_PHOTO } from '@/data/master'
import { Badge } from '@/components/ui/badge'
import { SceneImage } from '@/components/common/SceneImage'
import { BookingBadge } from '@/components/common/status'
import { SearchPanel } from '@/components/tourist/SearchPanel'
import { SpotCard } from '@/components/tourist/SpotCard'
import { isPast } from '@/lib/domain'
import { formatDate } from '@/lib/format'
import { useCurrentTourist } from '@/hooks/data'
import type { PlaceCategory } from '@/types'
import type { ReactNode } from 'react'

const KEYWORDS = ['灯台', '朝市', '海鮮', '海水浴', 'グランピング', '古民家', 'サウナ', '酒蔵']

function Section({ icon, title, to, children }: { icon: ReactNode; title: string; to: string; children: ReactNode }) {
  return (
    <section className="mt-6 lg:mt-12">
      <div className="mb-3 flex items-center justify-between px-4 lg:px-4">
        <h2 className="flex items-center gap-2 text-base font-bold lg:text-xl"><span className="text-red-600">{icon}</span>{title}</h2>
        <Link to={to} className="flex items-center text-xs font-bold text-primary lg:text-sm">すべて見る<ChevronRight className="h-4 w-4" /></Link>
      </div>
      {children}
    </section>
  )
}

export default function Home() {
  const { places, areas, bookings } = useDb()
  const me = useCurrentTourist()
  const upcoming = bookings.filter((b) => b.touristId === me.id && !isPast(b)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0]
  const by = (c: PlaceCategory) => places.filter((p) => p.category === c)
  const rows: { cat: PlaceCategory; title: string; icon: ReactNode; to: string }[] = [
    { cat: 'sightseeing', title: '観光スポット', icon: <Landmark className="h-5 w-5" />, to: '/spots?type=sightseeing' },
    { cat: 'lodging', title: '宿', icon: <BedDouble className="h-5 w-5" />, to: '/spots?type=lodging' },
    { cat: 'restaurant', title: 'グルメ・カフェ', icon: <Utensils className="h-5 w-5" />, to: '/spots?type=restaurant' },
  ]

  return (
    <div>
      {/* ヒーロー + 検索 */}
      <section className="relative lg:mt-5 lg:overflow-hidden lg:rounded-md">
        <div className="relative h-48 sm:h-60 lg:h-[570px]">
          <SceneImage kind="lighthouse" photoUrl={HERO_PHOTO} alt="丘の上に立つ灯台といすみの田園風景" className="object-[75%_30%] lg:object-center" />
          <div className="absolute left-0 top-4 w-[62%] max-w-[300px] lg:top-10 lg:w-auto lg:max-w-none lg:pl-[430px]">
            <div className="bg-red-600 py-2 pl-4 pr-8 text-white shadow-sm [clip-path:polygon(0_0,100%_0,88%_100%,0_100%)] lg:py-3 lg:pl-6 lg:pr-14">
              <p className="text-[11px] font-bold lg:text-sm">駅から、行きたい場所まで</p>
              <p className="whitespace-nowrap text-xl font-bold leading-tight sm:text-2xl lg:text-4xl">いすみの旅を送迎で</p>
              <p className="text-[11px] lg:text-sm">観光・宿・グルメへ、いつでも予約OK</p>
            </div>
          </div>
        </div>
        <SearchPanel className="lg:absolute lg:left-5 lg:top-5 lg:w-[380px] lg:rounded-md lg:shadow-lg" />
      </section>

      {upcoming && (
        <div className="mx-4 mt-4 lg:mx-0">
          <Link to={`/reservations/${upcoming.id}`} className="flex items-center gap-3 rounded-md border-l-4 border-primary bg-primary-soft px-4 py-3">
            <Clock className="h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-bold">次のご予約：{formatDate(upcoming.date)} {upcoming.time}</p>
              <p className="truncate text-muted-foreground">{places.find((p) => p.id === upcoming.pickupId)?.name} → {places.find((p) => p.id === upcoming.destinationId)?.name}</p>
            </div>
            <BookingBadge booking={upcoming} />
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        </div>
      )}

      {/* 注目キーワード */}
      <section className="mt-6 bg-muted px-4 py-4 lg:rounded-md">
        <h2 className="mb-2 text-sm font-bold">いすみ 注目キーワード</h2>
        <ul className="flex flex-wrap gap-2">
          {KEYWORDS.map((k) => <li key={k}><Link to={`/spots?q=${encodeURIComponent(k)}`} className="block rounded border bg-card px-3 py-1.5 text-sm hover:border-primary">{k}</Link></li>)}
        </ul>
      </section>

      {rows.map((r) => (
        <Section key={r.cat} icon={r.icon} title={r.title} to={r.to}>
          <ul className="flex snap-x gap-3 overflow-x-auto px-4 pb-2 lg:grid lg:grid-cols-4 lg:gap-5 lg:overflow-visible">
            {by(r.cat).slice(0, 8).map((p) => <li key={p.id} className="w-[72%] max-w-[300px] shrink-0 snap-start lg:w-auto lg:max-w-none"><SpotCard place={p} className="h-full" /></li>)}
          </ul>
        </Section>
      ))}

      {/* エリア */}
      <section className="mt-8 px-4 lg:mt-12">
        <h2 className="mb-3 text-base font-bold lg:text-xl">対応エリア</h2>
        <ul className="grid gap-3 lg:grid-cols-4">
          {areas.map((a) => (
            <li key={a.id} className="flex gap-3 overflow-hidden rounded-md border bg-card lg:block">
              <div className="h-20 w-28 shrink-0 lg:h-32 lg:w-auto"><SceneImage kind={a.scene} photoUrl={a.photoUrl} alt={a.name} /></div>
              <div className="min-w-0 flex-1 p-2.5 lg:p-3">
                <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold">{a.name}{a.status === 'active' ? <Badge tone="green">運行中</Badge> : <Badge tone="amber">準備中</Badge>}</p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{a.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8 px-4 lg:mt-12">
        <h2 className="mb-3 text-base font-bold lg:text-xl">ご利用の流れ</h2>
        <ol className="grid gap-4 lg:grid-cols-4">
          {[['行き先を選ぶ', '観光スポット・宿・飲食店から選べます'], ['日時と人数を決める', '宿泊中の外出や帰りの時刻もまとめて予約'], ['予約を申し込む', '運行事業者が内容を確認します'], ['ドライバーが迎えに行く', '当日の状況はアプリで確認できます']].map(([t, d], i) => (
            <li key={t} className="flex gap-3"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{i + 1}</span><div><p className="font-bold">{t}</p><p className="text-sm text-muted-foreground">{d}</p></div></li>
          ))}
        </ol>
      </section>
      <p className="mx-4 mt-8 rounded bg-muted px-4 py-3 text-xs leading-relaxed text-muted-foreground lg:mx-0">送迎は各エリアの自治体・NPO・運行事業者が運営します。地方シャトルは、予約と配車の管理を支援するプラットフォームです。掲載の施設は実在しますが、各施設との提携はありません。料金・空室・運行状況はデモ用のサンプルで、実際の内容とは異なります。</p>
    </div>
  )
}
