import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { CalendarCheck, Home, Search, User, Wallet } from 'lucide-react'
import { useEffect } from 'react'
import { Logo } from '@/components/common/Logo'
import { DemoBar } from '@/components/common/DemoBar'
import { useCurrentDriver } from '@/hooks/data'
import { cn } from '@/lib/utils'
import { RegistrationFlow } from '@/pages/driver/Registration'

const NAV = [
  { to: '/driver', label: 'ホーム', Icon: Home, end: true },
  { to: '/driver/jobs', label: 'しごと探し', Icon: Search },
  { to: '/driver/trips', label: '予定', Icon: CalendarCheck },
  { to: '/driver/earnings', label: '報酬', Icon: Wallet },
  { to: '/driver/mypage', label: 'マイページ', Icon: User },
]

export default function DriverLayout() {
  const driver = useCurrentDriver()
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const approved = driver.status === 'approved'

  return (
    <div className="driver-ui min-h-screen">
      <DemoBar />
      <header className="border-b bg-card">
        <div className="mx-auto flex h-14 max-w-xl items-center justify-between px-4">
          <Link to="/driver"><Logo /></Link>
          <span className="text-sm font-bold text-primary">ドライバー用</span>
        </div>
      </header>
      <main className="mx-auto max-w-xl pb-28">{approved ? <Outlet /> : <RegistrationFlow />}</main>
      {approved && (
        <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t bg-card" aria-label="メニュー">
          <ul className="mx-auto grid max-w-xl grid-cols-5">
            {NAV.map(({ to, label, Icon, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} className={({ isActive }) => cn('flex h-[72px] flex-col items-center justify-center gap-1 text-[12px] font-bold', isActive ? 'bg-primary-soft text-primary' : 'text-muted-foreground')}>
                  <Icon className="h-6 w-6" />{label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  )
}
