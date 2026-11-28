import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ChevronRight, Clock, MapPin, Info } from 'lucide-react'
import { useDb } from '@/services/db'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { SceneImage } from '@/components/common/SceneImage'
import { CATEGORY_LABEL, isPast } from '@/lib/domain'
import { formatDate } from '@/lib/format'
import { BookingBadge } from '@/components/common/status'
import { useDraft } from './draft'
import { useCurrentTourist } from '@/hooks/data'

export default function Home() {
  const { areas, places, bookings, operators } = useDb()
  const me = useCurrentTourist()
  const { patch, reset } = useDraft()
  const nav = useNavigate()
  const recommended = places.filter((p) => p.recommended)
  const upcoming = bookings
    .filter((b) => b.touristId === me.id && !isPast(b))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0]
  const upPlace = (id: string) => places.find((p) => p.id === id)!

  return (
    <div>
      {/* ヒーロー */}
      <section className="relative md:mt-4 md:overflow-hidden md:rounded-2xl">
        <div className="h-64 sm:h-80">
          <SceneImage kind="lighthouse" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#10241b]/80 via-[#10241b]/20 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-5 pb-10 text-white sm:p-8 sm:pb-12">
          <p className="text-sm font-medium text-white/85">千葉県いすみ市 / 観光客のための送迎予約</p>
          <h1 className="mt-1 text-2xl font-bold leading-snug sm:text-4xl">駅からその先へ。<br />海と里山を、気ままに巡る旅。</h1>
        </div>
      </section>

      {/* 予約の入口 */}
      <section className="relative z-10 mx-4 -mt-5 rounded-xl border bg-card p-4 sm:mx-8 sm:p-5">
        <p className="mb-3 text-sm font-bold">どこからどこへ行きますか？</p>
        <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
          <Link to="/book/route" onClick={() => patch({ pickupId: 'p-ohara-st' })} className="flex items-center gap-3 rounded-lg border bg-background px-4 py-3 hover:border-primary">
            <span className="h-3 w-3 rounded-full border-[3px] border-primary" />
            <span className="text-sm"><span className="block text-[11px] text-muted-foreground">出発地</span>大原駅</span>
          </Link>
          <Link to="/book/route" className="flex items-center gap-3 rounded-lg border bg-background px-4 py-3 hover:border-primary">
            <MapPin className="h-4 w-4 text-accent" />
            <span className="text-sm text-muted-foreground"><span className="block text-[11px]">目的地</span>観光地・お店・宿を選ぶ</span>
          </Link>
          <Button size="lg" className="h-auto py-3 sm:px-8" onClick={() => nav('/book/route')}>
            送迎を予約する
          </Button>
        </div>
      </section>

      {upcoming && (
        <section className="mx-4 mt-6 sm:mx-8">
          <Link to={`/reservations/${upcoming.id}`} className="flex items-center gap-3 rounded-lg border-l-4 border-primary bg-primary-soft px-4 py-3">
            <Clock className="h-5 w-5 shrink-0 text-primary" />
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-bold">次のご予約：{formatDate(upcoming.date)} {upcoming.time}</p>
              <p className="truncate text-muted-foreground">{upPlace(upcoming.pickupId).name} → {upPlace(upcoming.destinationId).name}</p>
            </div>
            <BookingBadge booking={upcoming} />
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        </section>
      )}

      {/* おすすめスポット */}
      <section className="mt-9">
        <div className="mb-3 flex items-end justify-between px-4 sm:px-8">
          <div>
            <h2 className="text-lg font-bold">いすみのおすすめスポット</h2>
            <p className="text-sm text-muted-foreground">気になる場所から、送迎を予約できます</p>
          </div>
          <Link to="/spots" className="flex items-center gap-0.5 text-sm font-medium text-primary">すべて見る<ChevronRight className="h-4 w-4" /></Link>
        </div>
        <ul className="flex snap-x gap-3 overflow-x-auto px-4 pb-2 sm:px-8 md:grid md:grid-cols-4 md:overflow-visible">
          {recommended.slice(0, 8).map((p) => (
            <li key={p.id} className="w-60 shrink-0 snap-start md:w-auto">
              <Link to={`/spots/${p.id}`} className="group block">
                <div className="aspect-[4/3] overflow-hidden rounded-xl">
                  <SceneImage kind={p.scene} photoUrl={p.photoUrl} alt={p.name} className="transition-transform duration-300 group-hover:scale-105" />
                </div>
                <p className="mt-2 text-xs text-muted-foreground">{CATEGORY_LABEL[p.category]}</p>
                <p className="font-bold leading-snug">{p.name}</p>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 対応エリア */}
      <section className="mt-9 px-4 sm:px-8">
        <h2 className="mb-1 text-lg font-bold">対応エリア</h2>
        <p className="mb-3 text-sm text-muted-foreground">エリアごとに、運行事業者が送迎を行います。</p>
        <ul className="divide-y rounded-xl border bg-card">
          {areas.map((a) => {
            const op = operators.find((o) => o.id === a.operatorId)
            const active = a.status === 'active'
            return (
              <li key={a.id}>
                <button
                  disabled={!active}
                  onClick={() => {
                    reset()
                    nav('/book/route')
                  }}
                  className="flex w-full items-center gap-4 p-3 text-left enabled:hover:bg-muted/60 disabled:opacity-60"
                >
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg">
                    <SceneImage kind={a.scene} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-bold">
                      {a.name}
                      {active ? <Badge tone="green">運行中</Badge> : <Badge tone="amber">準備中</Badge>}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">{a.description}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{active ? `${a.serviceStart}〜${a.serviceEnd}・運行：${op?.name}` : '運行開始までお待ちください'}</p>
                  </div>
                  {active && <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground" />}
                </button>
              </li>
            )
          })}
        </ul>
      </section>

      {/* ご利用の流れ */}
      <section className="mt-9 px-4 sm:px-8">
        <h2 className="mb-3 text-lg font-bold">ご利用の流れ</h2>
        <ol className="grid gap-4 sm:grid-cols-4">
          {[
            ['行き先を選ぶ', '駅・観光地・お店・宿から選べます'],
            ['日時と人数を決める', '空き状況がひと目でわかります'],
            ['予約を申し込む', '運行事業者が内容を確認します'],
            ['ドライバーが迎えに行く', '当日の状況はアプリで確認できます'],
          ].map(([t, d], i) => (
            <li key={t} className="flex gap-3 sm:block">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground sm:mb-2">{i + 1}</span>
              <div>
                <p className="font-bold">{t}</p>
                <p className="text-sm text-muted-foreground">{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-4 mt-9 flex gap-3 rounded-lg bg-muted px-4 py-3 text-xs leading-relaxed text-muted-foreground sm:mx-8">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>
          送迎は各エリアの自治体・NPO・運行事業者が運営します。地方シャトルは、予約と配車の管理を支援するプラットフォームです。
          表示されている施設・料金・運行状況はデモ用のサンプルで、実際の内容とは異なります。
        </p>
      </section>
    </div>
  )
}
