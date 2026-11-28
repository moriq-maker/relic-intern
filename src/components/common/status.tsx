import { Badge } from '@/components/ui/badge'
import type { Booking, DriverStatus, JobStatus, ApplicationStatus } from '@/types'
import { BOOKING_LABEL, TRIP_LABEL } from '@/lib/domain'

/** 観光客・事業者向けの総合ステータス */
export function bookingDisplay(b: Booking): { label: string; tone: 'neutral' | 'green' | 'solid' | 'amber' | 'red' | 'blue' } {
  if (b.status === 'requested') return { label: '承認待ち', tone: 'amber' }
  if (b.status === 'rejected') return { label: BOOKING_LABEL.rejected, tone: 'red' }
  if (b.status === 'cancelled') return { label: 'キャンセル済み', tone: 'neutral' }
  if (b.status === 'completed' || b.tripStatus === 'done') return { label: '送迎完了', tone: 'neutral' }
  if (b.tripStatus === 'pickup') return { label: TRIP_LABEL.pickup, tone: 'solid' }
  if (b.tripStatus === 'arrived') return { label: TRIP_LABEL.arrived, tone: 'solid' }
  if (b.tripStatus === 'riding') return { label: TRIP_LABEL.riding, tone: 'solid' }
  if (b.tripStatus === 'assigned') return { label: TRIP_LABEL.assigned, tone: 'green' }
  return { label: 'ドライバー手配中', tone: 'blue' }
}

export function BookingBadge({ booking }: { booking: Booking }) {
  const d = bookingDisplay(booking)
  return <Badge tone={d.tone}>{d.label}</Badge>
}

export function DriverStatusBadge({ status }: { status: DriverStatus }) {
  const m: Record<DriverStatus, [string, 'neutral' | 'green' | 'amber' | 'red']> = {
    draft: ['未登録', 'neutral'],
    pending: ['審査中', 'amber'],
    approved: ['承認済み', 'green'],
    rejected: ['見送り', 'red'],
    suspended: ['稼働停止', 'red'],
  }
  return <Badge tone={m[status][1]}>{m[status][0]}</Badge>
}

export function JobStatusBadge({ status }: { status: JobStatus }) {
  const m = { open: ['募集中', 'green'], filled: ['決定済み', 'neutral'], closed: ['終了', 'neutral'] } as const
  return <Badge tone={m[status][1]}>{m[status][0]}</Badge>
}

export function ApplicationBadge({ status }: { status: ApplicationStatus }) {
  const m = { applied: ['審査中', 'amber'], accepted: ['採用', 'green'], rejected: ['不採用', 'red'], withdrawn: ['取り下げ', 'neutral'] } as const
  return <Badge tone={m[status][1]}>{m[status][0]}</Badge>
}
