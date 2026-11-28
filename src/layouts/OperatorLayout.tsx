import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { BarChart3, ClipboardList, Gauge, Megaphone, Menu, Settings, MapPinned, Users, UserCheck, Wallet, Route } from 'lucide-react'
import { Logo } from '@/components/common/Logo'
import { DemoBar } from '@/components/common/DemoBar'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { useCurrentOperator } from '@/hooks/data'
import { useDb } from '@/services/db'
import { cn } from '@/lib/utils'

const GROUPS = [
  { title: '運行管理', items: [
    { to: '/operator', label: 'ダッシュボード', Icon: Gauge, end: true },
    { to: '/operator/bookings', label: '予約管理', Icon: ClipboardList, badge: 'bookings' },
    { to: '/operator/dispatch', label: '配車ボード', Icon: Route, badge: 'dispatch' },
  ] },
  { title: 'ドライバー', items: [
    { to: '/operator/drivers', label: 'ドライバー一覧', Icon: Users },
    { to: '/operator/jobs', label: '募集管理', Icon: Megaphone },
    { to: '/operator/applications', label: '応募・審査', Icon: UserCheck, badge: 'apps' },
  ] },
  { title: '運営', items: [
    { to: '/operator/places', label: 'エリア・乗降場所', Icon: MapPinned },
    { to: '/operator/revenue', label: '売上・手数料', Icon: Wallet },
    { to: '/operator/analytics', label: '利用状況分析', Icon: BarChart3 },
    { to: '/operator/settings', label: '事業者設定', Icon: Settings },
  ] },
] as const

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const op = useCurrentOperator()
  const db = useDb()
  const counts = {
    bookings: db.bookings.filter((b) => b.operatorId === op.id && b.status === 'requested').length,
    dispatch: db.bookings.filter((b) => b.operatorId === op.id && b.status === 'approved' && !b.driverId && b.date >= new Date().toISOString().slice(0, 10)).length,
    apps: db.applications.filter((a) => a.status === 'applied').length + db.drivers.filter((d) => d.operatorId === op.id && d.status === 'pending').length,
  }
  return (
    <div className="flex h-full flex-col bg-[#14372b] text-white">
      <div className="flex h-14 items-center px-5"><Logo light /></div>
      <div className="mx-3 mb-3 rounded-md bg-white/10 px-3 py-2">
        <p className="text-[11px] text-white/60">ログイン中の事業者</p>
        <p className="truncate text-sm font-medium">{op.name}</p>
      </div>
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 pb-6" aria-label="管理メニュー">
        {GROUPS.map((g) => (
          <div key={g.title}>
            <p className="mb-1 px-3 text-[11px] font-medium tracking-wide text-white/50">{g.title}</p>
            {g.items.map((n) => {
              const c = 'badge' in n ? counts[n.badge] : 0
              return (
                <NavLink key={n.to} to={n.to} end={'end' in n ? n.end : false} onClick={onNavigate}
                  className={({ isActive }) => cn('flex items-center gap-3 rounded-md px-3 py-2 text-sm', isActive ? 'bg-white text-[#14372b] font-bold' : 'text-white/80 hover:bg-white/10')}>
                  <n.Icon className="h-4 w-4" />
                  <span className="flex-1">{n.label}</span>
                  {c > 0 && <span className="rounded-full bg-accent px-1.5 text-[11px] font-bold text-accent-foreground">{c}</span>}
                </NavLink>
              )
            })}
          </div>
        ))}
      </nav>
      <p className="border-t border-white/10 px-5 py-3 text-[11px] leading-relaxed text-white/50">地方シャトルは予約・配車管理を支援するプラットフォームです。運行主体は各事業者です。</p>
    </div>
  )
}

export default function OperatorLayout() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  useEffect(() => { window.scrollTo(0, 0); setOpen(false) }, [pathname])
  return (
    <div className="min-h-screen">
      <DemoBar />
      <div className="flex">
        <aside className="sticky top-10 hidden h-[calc(100vh-2.5rem)] w-60 shrink-0 lg:block"><Sidebar /></aside>
        <div className="min-w-0 flex-1">
          <header className="sticky top-10 z-20 flex h-14 items-center justify-between border-b bg-card px-4 lg:hidden">
            <Link to="/operator"><Logo /></Link>
            <button onClick={() => setOpen(true)} className="rounded-md p-2 hover:bg-muted" aria-label="メニューを開く"><Menu className="h-5 w-5" /></button>
          </header>
          <main className="mx-auto max-w-[1280px] px-4 py-6 lg:px-8"><Outlet /></main>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="メニュー" side="right" className="max-w-xs"><div className="-mx-5 -my-4"><Sidebar onNavigate={() => setOpen(false)} /></div></DialogContent>
      </Dialog>
    </div>
  )
}

