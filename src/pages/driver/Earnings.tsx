import { useDb } from '@/services/db'
import { yen, formatShort, monthKey, todayISO } from '@/lib/format'
import { EmptyState } from '@/components/common/misc'
import { useDriverTrips } from './helpers'

export default function Earnings() {
  const { done, reward } = useDriverTrips()
  const { places } = useDb()
  const place = (id: string) => places.find((p) => p.id === id)!
  const month = monthKey(todayISO())
  const thisMonth = done.filter((b) => monthKey(b.date) === month)
  const total = thisMonth.reduce((s, b) => s + reward(b.fare), 0)
  const all = done.reduce((s, b) => s + reward(b.fare), 0)

  return (
    <div className="px-4 pt-5">
      <h1 className="mb-4 text-2xl font-bold">報酬・稼働の記録</h1>
      <div className="rounded-2xl bg-primary p-5 text-primary-foreground">
        <p className="text-base opacity-90">今月の報酬</p>
        <p className="mt-1 text-4xl font-bold tabular-nums">{yen(total)}</p>
        <p className="mt-2 text-base opacity-90">{thisMonth.length}件の送迎　／　これまでの合計 {yen(all)}</p>
      </div>
      <p className="mt-2 text-sm text-muted-foreground">報酬は運行事業者の締め日にまとめてお支払いされます（デモ表示）。</p>

      <h2 className="mb-2 mt-6 text-xl font-bold">送迎の記録</h2>
      {done.length === 0 ? (
        <EmptyState title="まだ記録がありません" />
      ) : (
        <ul className="divide-y rounded-2xl border bg-card">
          {done.slice(0, 40).map((b) => (
            <li key={b.id} className="flex items-center gap-3 px-4 py-4">
              <div className="min-w-0 flex-1">
                <p className="text-base text-muted-foreground">{formatShort(b.date)} {b.time}</p>
                <p className="truncate text-lg font-bold">{place(b.pickupId).name} → {place(b.destinationId).name}</p>
              </div>
              <p className="text-xl font-bold tabular-nums">{yen(reward(b.fare))}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
