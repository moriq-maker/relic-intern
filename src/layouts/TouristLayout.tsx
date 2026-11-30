import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { CalendarClock, ChevronRight, History, Menu, Search, Star, User } from 'lucide-react'
import { Logo } from '@/components/common/Logo'
import { DemoBar } from '@/components/common/DemoBar'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import { DraftProvider } from '@/pages/tourist/draft'
import { useCurrentTourist } from '@/hooks/data'
import { USE_PHOTOS } from '@/data/master'

const TABS = [
  { to: '/', label: '検索', Icon: Search, end: true },
  { to: '/spots', label: '宿・スポット', Icon: Star },
  { to: '/reservations', label: '予約状況', Icon: History },
  { to: '/mypage', label: 'マイページ', Icon: User },
]

const GLOBAL_NAV = [
  { to: '/', label: 'トップ', end: true },
  { to: '/spots?type=sightseeing', label: '観光スポット' },
  { to: '/spots?type=lodging', label: '宿' },
  { to: '/book/route', label: '日帰りで予約' },
  { to: '/book/stay', label: '宿泊で予約' },
  { to: '/reservations', label: '予約状況' },
]

const MENU = [
  { to: '/', label: 'トップ' },
  { to: '/book/route', label: '日帰りで予約する' },
  { to: '/book/stay', label: '宿泊で予約する' },
  { to: '/spots', label: '宿・観光スポットを探す' },
  { to: '/reservations', label: '予約状況・履歴' },
  { to: '/mypage', label: 'マイページ' },
]

export default function TouristLayout() {
  const { pathname } = useLocation()
  const nav = useNavigate()
  const me = useCurrentTourist()
  const [menu, setMenu] = useState(false)
  const [q, setQ] = useState('')
  useEffect(() => {
    window.scrollTo(0, 0)
    setMenu(false)
  }, [pathname])
  useEffect(() => {
    document.documentElement.classList.add('theme-tourist')
    return () => document.documentElement.classList.remove('theme-tourist')
  }, [])
  const { search } = useLocation()
  const isActiveNav = (n: { to: string; end?: boolean }) => (n.to.includes('?') ? pathname + search === n.to : n.end ? pathname === n.to : pathname.startsWith(n.to) && !(pathname === '/spots' && search))
  const inBooking = pathname.startsWith('/book/')

  return (
    <DraftProvider>
      <DemoBar />

      {/* PC: ユーティリティバー */}
      <div className="hidden border-b bg-muted text-xs text-muted-foreground lg:block">
        <div className="mx-auto flex h-8 max-w-[1200px] items-center justify-between px-4">
          <span>千葉県いすみ市の観光送迎予約サービス（デモ）</span>
          <div className="flex gap-5"><Link to="/mypage" className="hover:text-primary">{me.name}さん</Link><Link to="/reservations" className="hover:text-primary">予約の確認</Link><span>ヘルプ</span></div>
        </div>
      </div>

      <header className="sticky top-10 z-30 border-b bg-card">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 lg:h-[72px]">
          <button onClick={() => nav(-1)} className={cn('h-11 w-11 text-2xl text-muted-foreground lg:hidden', !inBooking && 'invisible')} aria-label="戻る">‹</button>
          <Link to="/" aria-label="地方シャトル ホーム" className="lg:mr-8"><Logo /></Link>
          <form onSubmit={(e) => { e.preventDefault(); nav(`/spots?q=${encodeURIComponent(q)}`) }} className="mx-auto hidden max-w-xl flex-1 lg:flex">
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="宿・観光スポット・お店の名前で探す" aria-label="宿・観光スポットを探す" className="h-11 flex-1 rounded-l-md border border-r-0 border-input px-4 text-sm" />
            <button className="flex h-11 w-14 items-center justify-center rounded-r-md bg-accent text-accent-foreground" aria-label="検索"><Search className="h-5 w-5" /></button>
          </form>
          <button onClick={() => setMenu(true)} className="flex h-11 w-11 items-center justify-end text-primary lg:hidden" aria-label="メニューを開く"><Menu className="h-7 w-7" /></button>
          <Link to="/mypage" className="ml-6 hidden items-center gap-2 text-sm font-medium lg:flex"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-soft font-bold text-primary">{me.name.slice(0, 1)}</span>マイページ</Link>
        </div>
        {/* PC: グローバルナビ */}
        <nav className="hidden bg-primary lg:block" aria-label="メインメニュー">
          <ul className="mx-auto flex max-w-[1200px] px-4">
            {GLOBAL_NAV.map((n) => (
              <li key={n.to}>
                <Link to={n.to} className={cn('block px-5 py-3 text-sm font-bold text-white/90 hover:bg-white/10', isActiveNav(n) && 'bg-white/20 text-white')}>{n.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className={cn('mx-auto max-w-[1200px]', !inBooking && 'pb-20 lg:pb-12')}><Outlet /></main>

      {/* PC: フッター */}
      <footer className="hidden border-t bg-muted lg:block">
        <div className="mx-auto grid max-w-[1200px] grid-cols-4 gap-8 px-4 py-10 text-sm">
          <div><Logo /><p className="mt-3 leading-relaxed text-muted-foreground">地方を訪れる観光客のための送迎予約サービス。送迎は各エリアの自治体・NPO・運行事業者が運営します。</p></div>
          {[
            ['予約する', ['日帰りで予約', '宿泊で予約', '予約状況・履歴']],
            ['探す', ['観光スポット', '宿', '飲食店・駅', '対応エリア']],
            ['ご案内', ['ご利用の流れ', 'キャンセルについて', '運行事業者の方へ', 'ドライバー募集']],
          ].map(([t, items]) => (
            <div key={t as string}><p className="mb-3 font-bold">{t as string}</p><ul className="space-y-2 text-muted-foreground">{(items as string[]).map((i) => <li key={i}>{i}</li>)}</ul></div>
          ))}
        </div>
        <p className="border-t bg-card py-4 text-center text-xs text-muted-foreground">掲載の施設は実在しますが、提携はありません。料金・空室・運行状況はデモ用のサンプルで、実際とは異なります。{USE_PHOTOS && <Link to="/credits" className="ml-3 underline">写真の出典</Link>}</p>
      </footer>

      {/* スマホ: 下部タブ */}
      {!inBooking && (
        <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t bg-card lg:hidden" aria-label="タブメニュー">
          <ul className="mx-auto grid max-w-md grid-cols-4">
            {TABS.map(({ to, label, Icon, end }) => (
              <li key={to}>
                <NavLink to={to} end={end} className={({ isActive }) => cn('flex h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-bold', isActive ? 'text-primary' : 'text-muted-foreground')}>
                  {({ isActive }) => (<><Icon className={cn('h-6 w-6', isActive && 'fill-primary/15')} />{label}</>)}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <Dialog open={menu} onOpenChange={setMenu}>
        <DialogContent title="メニュー" side="right" className="max-w-xs">
          <ul className="-mx-5 -my-4 divide-y">
            {MENU.map((m) => (
              <li key={m.to}><Link to={m.to} className="flex items-center justify-between px-5 py-4 font-medium">{m.label}<ChevronRight className="h-4 w-4 text-muted-foreground" /></Link></li>
            ))}
            <li className="flex items-center gap-2 px-5 py-4 text-xs text-muted-foreground"><CalendarClock className="h-4 w-4" />運行時間 8:00〜18:00（水曜休運）</li>
          </ul>
        </DialogContent>
      </Dialog>
    </DraftProvider>
  )
}
