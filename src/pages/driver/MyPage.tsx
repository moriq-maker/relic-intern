import { useState } from 'react'
import { Car, Phone, Star } from 'lucide-react'
import { api } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Select } from '@/components/ui/form'
import { useToast } from '@/components/ui/toast'
import { Badge } from '@/components/ui/badge'
import { useDriverTrips } from './helpers'
import { cn } from '@/lib/utils'
import { minToTime } from '@/lib/format'

const WD = ['日', '月', '火', '水', '木', '金', '土']
const TIMES = Array.from({ length: 17 }, (_, i) => minToTime((6 + i) * 60))

export default function DriverMyPage() {
  const { me, op } = useDriverTrips()
  const toast = useToast()
  const [days, setDays] = useState<number[]>(me.weekdays)
  const [start, setStart] = useState(me.shiftStart)
  const [end, setEnd] = useState(me.shiftEnd)
  const [busy, setBusy] = useState(false)
  const dirty = days.join() !== me.weekdays.join() || start !== me.shiftStart || end !== me.shiftEnd

  return (
    <div className="px-4 pt-5">
      <div className="flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-2xl font-bold text-primary">{me.name.slice(0, 1)}</span>
        <div>
          <h1 className="text-2xl font-bold">{me.name}さん</h1>
          <p className="flex items-center gap-1 text-base text-muted-foreground"><Star className="h-4 w-4 fill-accent text-accent" />{me.rating.toFixed(1)}　送迎{me.tripCount}回</p>
        </div>
      </div>

      <h2 className="mb-2 mt-7 text-xl font-bold">働ける日・時間</h2>
      <div className="rounded-2xl border bg-card p-4">
        <p className="mb-2 text-base text-muted-foreground">働ける曜日をタップして選びます</p>
        <div className="grid grid-cols-7 gap-1.5">
          {WD.map((w, i) => (
            <button key={w} aria-pressed={days.includes(i)} onClick={() => setDays((d) => (d.includes(i) ? d.filter((x) => x !== i) : [...d, i].sort()))}
              className={cn('h-14 rounded-xl border text-lg font-bold', days.includes(i) ? 'border-primary bg-primary text-primary-foreground' : 'bg-card')}>{w}</button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <div><p className="mb-1 text-base">はじめ</p><Select value={start} onChange={(e) => setStart(e.target.value)}>{TIMES.map((t) => <option key={t}>{t}</option>)}</Select></div>
          <div><p className="mb-1 text-base">おわり</p><Select value={end} onChange={(e) => setEnd(e.target.value)}>{TIMES.map((t) => <option key={t}>{t}</option>)}</Select></div>
        </div>
        <Button size="xl" className="mt-4 w-full" disabled={!dirty || start >= end || days.length === 0} loading={busy} onClick={async () => { setBusy(true); await api.saveSchedule(me.id, days, start, end); setBusy(false); toast('稼働できる日時を保存しました') }}>保存する</Button>
        {start >= end && <p className="mt-2 text-sm font-medium text-destructive">おわりの時間は、はじめより後にしてください。</p>}
      </div>

      <h2 className="mb-2 mt-7 text-xl font-bold">登録情報</h2>
      <dl className="divide-y rounded-2xl border bg-card px-4 text-base">
        <div className="flex items-center justify-between py-3"><dt className="text-muted-foreground">状態</dt><dd><Badge tone="green" className="text-sm">承認済み</Badge></dd></div>
        <div className="flex items-center justify-between py-3"><dt className="text-muted-foreground">車</dt><dd className="flex items-center gap-1 font-bold"><Car className="h-4 w-4" />{me.vehicleName}</dd></div>
        <div className="flex items-center justify-between py-3"><dt className="text-muted-foreground">ナンバー</dt><dd className="font-bold">{me.plate}</dd></div>
        <div className="py-3"><dt className="mb-2 text-muted-foreground">免許・講習</dt><dd className="flex flex-wrap gap-1.5">{me.qualifications.map((q) => <Badge key={q} className="text-sm">{q}</Badge>)}</dd></div>
        <div className="flex items-center justify-between py-3"><dt className="text-muted-foreground">運行事業者</dt><dd className="text-right font-bold">{op.name}</dd></div>
      </dl>
      <Button variant="outline" size="xl" className="mt-4 w-full" onClick={() => toast('デモのため発信はできません', 'error')}><Phone className="h-6 w-6" />運行事業者に電話する</Button>
      <p className="mt-6 text-sm text-muted-foreground">デモ画面です。画面上部のタブから、観光客・運行事業者の画面にも切り替えられます。</p>
    </div>
  )
}
