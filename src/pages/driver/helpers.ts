import { useMemo } from 'react'
import { useDb } from '@/services/db'
import { useCurrentDriver } from '@/hooks/data'
import { driverReward } from '@/lib/domain'

export function useDriverTrips() {
  const db = useDb()
  const me = useCurrentDriver()
  return useMemo(() => {
    const op = db.operators.find((o) => o.id === me.operatorId)!
    const mine = db.bookings.filter((b) => b.driverId === me.id && b.status !== 'cancelled' && b.status !== 'rejected')
    const sort = (a: { date: string; time: string }, b: { date: string; time: string }) => (a.date + a.time).localeCompare(b.date + b.time)
    const active = mine.filter((b) => b.tripStatus !== 'done' && b.status !== 'completed').sort(sort)
    const done = mine.filter((b) => b.tripStatus === 'done' || b.status === 'completed').sort((a, b) => sort(b, a))
    return { me, op, active, done, reward: (fare: number) => driverReward(fare, op.driverRewardRate) }
  }, [db, me])
}
