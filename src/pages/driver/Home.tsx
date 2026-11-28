import { Link } from 'react-router-dom'
import { ChevronRight, Search, Users } from 'lucide-react'
import { useDb } from '@/services/db'
import { api } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/form'
import { useToast } from '@/components/ui/toast'
import { TRIP_LABEL } from '@/lib/domain'
import { todayISO, yen, relativeDay } from '@/lib/format'
import { useDriverTrips } from './helpers'
import { NEXT_ACTION } from './TripDetail'
import { useState } from 'react'

export default function DriverHome() {
  const { me, active, done, reward } = useDriverTrips()
  const db = useDb()
  const toast = useToast()
  const [busy, setBusy] = useState(false)
  const place = (id: string) => db.places.find((p) => p.id === id)!
  const next = active[0]
  const today = todayISO()
  const todayDone = done.filter((b) => b.date === today)
  const todayReward = todayDone.reduce((s, b) => s + reward(b.fare), 0)
  const openJobs = db.jobs.filter((j) => j.operatorId === me.operatorId && j.status === 'open' && !db.applications.some((a) => a.jobId === j.id && a.driverId === me.id && a.status !== 'withdrawn' && a.status !== 'rejected')).length
  const tourist = next && db.tourists.find((t) => t.id === next.touristId)

  return (
    <div className="px-4 pt-5">
      <p className="text-lg text-muted-foreground">{me.name.split(' ')[0]}さん、こんにちは</p>

      <div className="mt-3 flex items-center justify-between rounded-2xl border bg-card p-4">
        <div>
          <p className="text-xl font-bold">{me.online ? '稼働中' : '休憩中'}</p>
          <p className="text-sm text-muted-foreground">{me.online ? '新しい送迎の連絡を受け付けています' : '送迎の連絡は届きません'}</p>
        </div>
        <Switch checked={me.online} label="稼働状態" onChange={(v) => { api.setOnline(me.id, v); toast(v ? '稼働中にしました' : '休憩中にしました') }} />
      </div>

      <h2 className="mb-2 mt-7 text-xl font-bold">次の送迎</h2>
      {next ? (
        <div className="rounded-2xl border-2 border-primary bg-card p-5">
          <p className="text-base font-bold text-primary">{relativeDay(next.date)} {next.time}　{next.tripStatus ? TRIP_LABEL[next.tripStatus] : ''}</p>
          <div className="relative mt-3 space-y-4 pl-8">
            <div className="absolute bottom-3 left-[9px] top-3 w-0.5 bg-border" />
            <div className="relative"><span className="absolute -left-8 top-1 h-5 w-5 rounded-full border-[5px] border-primary bg-card" /><p className="text-sm text-muted-foreground">乗せる場所</p><p className="text-xl font-bold">{place(next.pickupId).name}</p></div>
            <div className="relative"><span className="absolute -left-8 top-1 h-5 w-5 rounded-full bg-accent" /><p className="text-sm text-muted-foreground">降ろす場所</p><p className="text-xl font-bold">{place(next.destinationId).name}</p></div>
          </div>
          <p className="mt-4 flex items-center gap-2 text-lg"><Users className="h-5 w-5" />{tourist?.name}さん　{next.passengers}名</p>
          {next.note && <p className="mt-2 rounded-lg bg-warning px-3 py-2 text-base text-warning-foreground">連絡：{next.note}</p>}
          {next.tripStatus && next.tripStatus !== 'done' && (
            <Button size="xl" className="mt-5 w-full" loading={busy} onClick={async () => { setBusy(true); await api.advanceTrip(next.id); setBusy(false) }}>
              {NEXT_ACTION[next.tripStatus]}
            </Button>
          )}
          <Link to={`/driver/trips/${next.id}`} className="mt-3 flex items-center justify-center gap-1 py-2 text-lg font-bold text-primary">くわしく見る<ChevronRight className="h-5 w-5" /></Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed bg-card p-6 text-center">
          <p className="text-lg font-bold">予定している送迎はありません</p>
          <p className="mt-1 text-muted-foreground">募集中のお仕事を見てみましょう。</p>
          <Button asChild size="xl" className="mt-4 w-full"><Link to="/driver/jobs"><Search className="h-6 w-6" />募集中の送迎を見る</Link></Button>
        </div>
      )}

      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border bg-card p-4"><p className="text-sm text-muted-foreground">本日の送迎</p><p className="mt-1 text-3xl font-bold">{todayDone.length}<span className="ml-1 text-lg">件完了</span></p></div>
        <div className="rounded-2xl border bg-card p-4"><p className="text-sm text-muted-foreground">本日の報酬</p><p className="mt-1 text-3xl font-bold">{yen(todayReward)}</p></div>
      </div>

      <Link to="/driver/jobs" className="mt-4 flex items-center justify-between rounded-2xl bg-primary-soft p-4">
        <div><p className="text-lg font-bold text-primary">募集中の送迎 {openJobs}件</p><p className="text-sm text-muted-foreground">応募すると運行事業者が確認します</p></div>
        <ChevronRight className="h-6 w-6 text-primary" />
      </Link>
    </div>
  )
}
