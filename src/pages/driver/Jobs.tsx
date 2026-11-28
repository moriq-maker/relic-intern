import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Clock, Users } from 'lucide-react'
import { useDb } from '@/services/db'
import { api, ApiError } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Alert } from '@/components/ui/alert'
import { Textarea } from '@/components/ui/form'
import { useToast } from '@/components/ui/toast'
import { EmptyState } from '@/components/common/misc'
import { driverConflict } from '@/lib/domain'
import { formatDate, relativeDay, yen } from '@/lib/format'
import { useDriverTrips } from './helpers'

function useJobs() {
  const db = useDb()
  const { me } = useDriverTrips()
  const open = db.jobs
    .filter((j) => j.operatorId === me.operatorId && j.status === 'open')
    .map((j) => ({ job: j, booking: db.bookings.find((b) => b.id === j.bookingId)! }))
    .filter((x) => x.booking && x.booking.status === 'approved' && !x.booking.driverId)
    .sort((a, b) => (a.booking.date + a.booking.time).localeCompare(b.booking.date + b.booking.time))
  const myApp = (jobId: string) => db.applications.find((a) => a.jobId === jobId && a.driverId === me.id && (a.status === 'applied' || a.status === 'accepted'))
  return { db, me, open, myApp }
}

export function JobList() {
  const { db, me, open, myApp } = useJobs()
  const place = (id: string) => db.places.find((p) => p.id === id)!
  return (
    <div className="px-4 pt-5">
      <h1 className="text-2xl font-bold">募集中の送迎</h1>
      <p className="mb-4 text-base text-muted-foreground">できそうなお仕事に「応募」してください。</p>
      {open.length === 0 ? (
        <EmptyState title="今、募集中の送迎はありません" description="新しい募集が出ると、ここに表示されます。" />
      ) : (
        <ul className="space-y-3">
          {open.map(({ job, booking: b }) => {
            const applied = myApp(job.id)
            const conflict = driverConflict(db.bookings, me.id, b.date, b.time)
            return (
              <li key={job.id}>
                <Link to={`/driver/jobs/${job.id}`} className="block rounded-2xl border bg-card p-4 active:bg-muted">
                  <div className="flex items-center justify-between">
                    <p className="text-lg font-bold text-primary">{relativeDay(b.date)} {b.time}</p>
                    {applied ? <Badge tone="amber" className="text-sm">応募済み</Badge> : conflict ? <Badge tone="red" className="text-sm">時間が重なる</Badge> : null}
                  </div>
                  <p className="mt-1 text-xl font-bold leading-snug">{place(b.pickupId).name}<span className="mx-1 text-muted-foreground">→</span>{place(b.destinationId).name}</p>
                  <div className="mt-3 flex items-end justify-between">
                    <p className="flex items-center gap-3 text-base text-muted-foreground"><span className="flex items-center gap-1"><Users className="h-4 w-4" />{b.passengers}名</span></p>
                    <p className="text-2xl font-bold">{yen(job.pay)}</p>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export function JobDetail() {
  const { id } = useParams()
  const { db, me, myApp } = useJobs()
  const nav = useNavigate()
  const toast = useToast()
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const job = db.jobs.find((j) => j.id === id)
  const b = db.bookings.find((x) => x.id === job?.bookingId)
  if (!job || !b) return <div className="p-6 text-center text-lg">募集が見つかりません。</div>
  const from = db.places.find((p) => p.id === b.pickupId)!
  const to = db.places.find((p) => p.id === b.destinationId)!
  const applied = myApp(job.id)
  const closed = job.status !== 'open' || !!b.driverId
  const conflict = driverConflict(db.bookings, me.id, b.date, b.time)

  const apply = async () => {
    setBusy(true)
    setError('')
    try {
      await api.applyJob(job.id, me.id, msg)
      toast('応募しました。結果をお待ちください')
    } catch (e) {
      setError((e as ApiError).message)
    }
    setBusy(false)
  }

  return (
    <div className="px-4 pb-6 pt-4">
      <button onClick={() => nav(-1)} className="mb-2 flex items-center gap-1 py-2 text-lg font-medium text-muted-foreground"><ArrowLeft className="h-5 w-5" />もどる</button>
      <p className="text-lg font-bold text-primary">{formatDate(b.date)} {b.time}</p>
      <h1 className="mt-1 text-2xl font-bold leading-snug">{from.name}<span className="mx-1 text-muted-foreground">→</span>{to.name}</h1>

      <dl className="mt-4 divide-y rounded-2xl border bg-card px-4 text-lg">
        <div className="flex justify-between py-3"><dt className="text-muted-foreground">報酬</dt><dd className="text-2xl font-bold">{yen(job.pay)}</dd></div>
        <div className="flex justify-between py-3"><dt className="text-muted-foreground">人数</dt><dd className="font-bold">{b.passengers}名</dd></div>
        <div className="flex justify-between py-3"><dt className="text-muted-foreground">乗る場所</dt><dd className="font-bold">{from.name}</dd></div>
        <div className="flex justify-between py-3"><dt className="text-muted-foreground">降りる場所</dt><dd className="font-bold">{to.name}</dd></div>
        <div className="flex justify-between py-3"><dt className="text-muted-foreground">おおよその時間</dt><dd className="flex items-center gap-1 font-bold"><Clock className="h-5 w-5" />約1時間</dd></div>
      </dl>
      {job.note && <p className="mt-3 rounded-xl bg-muted p-4 text-base">運行事業者より：{job.note}</p>}

      <div className="mt-5 space-y-3">
        {closed && !applied && <Alert tone="warning" title="この募集は締め切られました" className="text-base">ほかの募集をご覧ください。</Alert>}
        {conflict && !applied && !closed && <Alert tone="warning" title="時間が重なっています" className="text-base">同じ時間帯（{conflict.time}〜）の送迎が確定しているため、応募できません。</Alert>}
        {error && <Alert tone="error" className="text-base">{error}</Alert>}
        {applied?.status === 'accepted' && <Alert tone="success" title="採用されました" className="text-base">「予定」に追加されています。</Alert>}
        {applied?.status === 'applied' && (
          <>
            <Alert tone="info" title="応募済みです" className="text-base">運行事業者が確認しています。結果が出るまでお待ちください。</Alert>
            <Button size="xl" variant="outline" className="w-full" loading={busy} onClick={async () => { setBusy(true); await api.withdrawApplication(applied.id); setBusy(false); toast('応募を取り下げました') }}>応募を取り下げる</Button>
          </>
        )}
        {!applied && !closed && !conflict && (
          <>
            <Textarea placeholder="ひとこと（任意）例：午前中なら対応できます" value={msg} onChange={(e) => setMsg(e.target.value)} />
            <Button size="xl" className="w-full" loading={busy} onClick={apply}>この仕事に応募する</Button>
          </>
        )}
        {applied?.status === 'accepted' && <Button asChild size="xl" className="w-full"><Link to={`/driver/trips/${b.id}`}>送迎の詳細を見る</Link></Button>}
      </div>
    </div>
  )
}
