import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/common/misc'
import { useDb } from '@/services/db'
import { TRIP_LABEL } from '@/lib/domain'
import { relativeDay, yen } from '@/lib/format'
import type { Booking } from '@/types'
import { useDriverTrips } from './helpers'

export default function Trips() {
  const { active, done, reward } = useDriverTrips()
  const { places } = useDb()
  const place = (id: string) => places.find((p) => p.id === id)!
  const Row = ({ b }: { b: Booking }) => (
    <li>
      <Link to={`/driver/trips/${b.id}`} className="flex items-center gap-3 rounded-2xl border bg-card p-4 active:bg-muted">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="text-lg font-bold text-primary">{relativeDay(b.date)} {b.time}</p>
            {b.tripStatus && <Badge tone={b.tripStatus === 'done' ? 'neutral' : 'green'} className="text-sm">{TRIP_LABEL[b.tripStatus]}</Badge>}
          </div>
          <p className="mt-0.5 text-lg font-bold leading-snug">{place(b.pickupId).name} → {place(b.destinationId).name}</p>
          <p className="text-base text-muted-foreground">{b.passengers}名　報酬 {yen(reward(b.fare))}</p>
        </div>
        <ChevronRight className="h-6 w-6 shrink-0 text-muted-foreground" />
      </Link>
    </li>
  )
  return (
    <div className="px-4 pt-5">
      <h1 className="mb-4 text-2xl font-bold">確定した送迎</h1>
      <Tabs defaultValue="active">
        <TabsList className="w-full">
          <TabsTrigger value="active" className="h-12 text-base">これから（{active.length}）</TabsTrigger>
          <TabsTrigger value="done" className="h-12 text-base">完了（{done.length}）</TabsTrigger>
        </TabsList>
        <TabsContent value="active">
          {active.length ? <ul className="space-y-3">{active.map((b) => <Row key={b.id} b={b} />)}</ul> : <EmptyState title="確定した送迎はありません" description="「しごと探し」から応募してみましょう。" />}
        </TabsContent>
        <TabsContent value="done">
          {done.length ? <ul className="space-y-3">{done.slice(0, 30).map((b) => <Row key={b.id} b={b} />)}</ul> : <EmptyState title="完了した送迎はまだありません" />}
        </TabsContent>
      </Tabs>
    </div>
  )
}
