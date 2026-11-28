import { NavLink, Outlet, Link, useLocation } from 'react-router-dom'
import { CalendarCheck, Compass, Home, MapPinned, User } from 'lucide-react'
import { Logo } from '@/components/common/Logo'
import { DemoBar } from '@/components/common/DemoBar'
import { cn } from '@/lib/utils'
import { DraftProvider } from '@/pages/tourist/draft'
import { useEffect } from 'react'
import { useCurrentTourist } from '@/hooks/data'

const NAV = [
  { to: '/', label: 'ホーム', Icon: Home, end: true },
  { to: '/spots', label: 'スポット', Icon: Compass },
  { to: '/book/route', label: '予約する', Icon: MapPinned, cta: true },
  { to: '/reservations', label: '予約状況', Icon: CalendarCheck },
  { to: '/mypage', label: 'マイページ', Icon: User },
]

export default function TouristLayout() {
  const { pathname } = useLocation()
  const me = useCurrentTourist()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const hideTabs = pathname.startsWith('/book/')

  return (
    <DraftProvider>
      <DemoBar />
      <header className="sticky top-10 z-30 border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link to="/" aria-label="地方シャトル ホーム">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-1 md:flex" aria-label="メインメニュー">
            {NAV.filter((n) => !n.cta).map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                className={({ isActive }) => cn('rounded-md px-3 py-2 text-sm font-medium hover:bg-muted', isActive && 'text-primary')}
              >
                {n.label}
              </NavLink>
            ))}
            <Link to="/book/route" className="ml-2 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90">
              送迎を予約する
            </Link>
          </nav>
          <Link to="/mypage" className="flex items-center gap-2 text-sm md:hidden" aria-label="マイページ">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{me.name.slice(0, 1)}</span>
          </Link>
        </div>
      </header>

      <main className={cn('mx-auto max-w-5xl', !hideTabs && 'pb-24 md:pb-10')}>
        <Outlet />
      </main>

      {!hideTabs && (
        <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t bg-card md:hidden" aria-label="タブメニュー">
          <ul className="mx-auto grid max-w-md grid-cols-5">
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink
                  to={n.to}
                  end={n.end}
                  className={({ isActive }) =>
                    cn('flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium', isActive ? 'text-primary' : 'text-muted-foreground')
                  }
                >
                  {n.cta ? (
                    <span className="-mt-5 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground ring-4 ring-background">
                      <n.Icon className="h-5 w-5" />
                    </span>
                  ) : (
                    <n.Icon className="h-5 w-5" />
                  )}
                  <span className={cn(n.cta && '-mt-0.5')}>{n.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </DraftProvider>
  )
}
