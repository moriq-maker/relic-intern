import { Link } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { useDb } from '@/services/db'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/common/misc'
import { BookingBadge } from '@/components/common/status'
import { isPast } from '@/lib/domain'
import { formatDate, yen } from '@/lib/format'
import type { Booking } from '@/types'

function Row({ b }: { b: Booking }) {
  const { places } = useDb()
  const from = places.find((p) => p.id === b.pickupId)!
  const to = places.find((p) => p.id === b.destinationId)!
  return (
    <li>
      <Link to={`/reservations/${b.id}`} className="flex items-center gap-3 rounded-md border bg-card p-4 hover:border-primary">
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex items-center gap-2">
            <BookingBadge booking={b} />
            <span className="text-xs text-muted-foreground">{b.code}</span>
          </div>
          <p className="font-bold">{formatDate(b.date)} {b.time}{b.legLabel && <span className="ml-2 text-xs font-normal text-primary">{b.legLabel}</span>}</p>
          <p className="truncate text-sm text-muted-foreground">{from.name} → {to.name}</p>
        </div>
        <div className="text-right">
          <p className="font-bold tabular-nums">{yen(b.fare)}</p>
          <p className="text-xs text-muted-foreground">{b.passengers}名</p>
        </div>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </Link>
    </li>
  )
}

export default function Reservations() {
  const { bookings, session } = useDb()
  const mine = bookings.filter((b) => b.touristId === session.touristId)
  const current = mine.filter((b) => !isPast(b)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const history = mine.filter(isPast).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))

  return (
    <div className="px-4 pt-6 sm:px-8">
      <h1 className="mb-4 text-xl font-bold">予約状況</h1>
      <Tabs defaultValue="current">
        <TabsList>
          <TabsTrigger value="current">現在の予約（{current.length}）</TabsTrigger>
          <TabsTrigger value="history">過去の履歴（{history.length}）</TabsTrigger>
        </TabsList>
        <TabsContent value="current">
          {current.length ? (
            <ul className="space-y-2">{current.map((b) => <Row key={b.id} b={b} />)}</ul>
          ) : (
            <EmptyState title="ご予約はありません" description="行き先を選んで、送迎を予約してみましょう。" action={<Button asChild><Link to="/book/route">送迎を予約する</Link></Button>} />
          )}
        </TabsContent>
        <TabsContent value="history">
          {history.length ? <ul className="space-y-2">{history.map((b) => <Row key={b.id} b={b} />)}</ul> : <EmptyState title="履歴はまだありません" />}
        </TabsContent>
      </Tabs>
    </div>
  )
}
