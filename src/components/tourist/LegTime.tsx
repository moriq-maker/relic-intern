import { useMemo } from 'react'
import { useDb } from '@/services/db'
import { Select } from '@/components/ui/form'
import { listSlots, type SlotStatus } from '@/lib/domain'

const LABEL: Record<SlotStatus, string> = { available: '空きあり', few: '残りわずか', full: '満席', soon: '受付終了', closed: '休運日' }

/** 指定した場所・日付で乗車できる時刻のセレクト（満席などは選べない） */
export function LegTime({ placeId, date, passengers, value, onChange, id, invalid }: { placeId: string; date: string; passengers: number; value?: string; onChange: (t: string | undefined) => void; id?: string; invalid?: boolean }) {
  const db = useDb()
  const place = db.places.find((p) => p.id === placeId)
  const area = db.areas.find((a) => a.id === place?.areaId)
  const slots = useMemo(() => (area ? listSlots(db, area, date, passengers) : []), [db, area, date, passengers])
  const current = slots.find((s) => s.time === value)
  const bad = !!value && (!current || !(current.status === 'available' || current.status === 'few'))
  return (
    <Select id={id} value={value ?? ''} onChange={(e) => onChange(e.target.value || undefined)} className={invalid || bad ? 'border-destructive' : ''}>
      <option value="">時刻を選ぶ</option>
      {slots.map((s) => (
        <option key={s.time} value={s.time} disabled={s.status !== 'available' && s.status !== 'few'}>{s.time}　{LABEL[s.status]}</option>
      ))}
    </Select>
  )
}
