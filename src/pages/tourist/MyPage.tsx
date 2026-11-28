import { Link } from 'react-router-dom'
import { Bell, CreditCard, HelpCircle, ChevronRight, Info } from 'lucide-react'
import { useDb } from '@/services/db'
import { useCurrentTourist } from '@/hooks/data'
import { USE_PHOTOS } from '@/data/master'
import { Stat } from '@/components/common/misc'
import { yen } from '@/lib/format'

export default function MyPage() {
  const { bookings } = useDb()
  const me = useCurrentTourist()
  const done = bookings.filter((b) => b.touristId === me.id && b.status === 'completed')
  const total = done.reduce((s, b) => s + b.fare, 0)
  const items = [
    { Icon: CreditCard, label: 'お支払い方法', sub: 'クレジットカード（デモ）' },
    { Icon: Bell, label: 'お知らせの設定', sub: '予約・配車の通知' },
    { Icon: HelpCircle, label: 'ご利用ガイド・お問い合わせ', sub: '' },
  ]
  return (
    <div className="px-4 pt-6 sm:px-8">
      <div className="mb-6 flex items-center gap-4">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-soft text-2xl font-bold text-primary">{me.name.slice(0, 1)}</span>
        <div>
          <h1 className="text-xl font-bold">{me.name}さん</h1>
          <p className="text-sm text-muted-foreground">{me.homeCity}在住・{me.email}</p>
        </div>
      </div>
      <div className="mb-6 grid grid-cols-2 gap-3">
        <Stat label="ご利用回数" value={`${done.length}回`} />
        <Stat label="累計のご利用額" value={yen(total)} />
      </div>
      <ul className="divide-y rounded-xl border bg-card">
        <li>
          <Link to="/reservations" className="flex items-center gap-3 px-4 py-4 hover:bg-muted/50">
            <span className="flex-1 font-medium">予約履歴を見る</span><ChevronRight className="h-4 w-4 text-muted-foreground" />
          </Link>
        </li>
        {items.map(({ Icon, label, sub }) => (
          <li key={label} className="flex items-center gap-3 px-4 py-4">
            <Icon className="h-5 w-5 text-primary" />
            <div className="flex-1"><p className="font-medium">{label}</p>{sub && <p className="text-xs text-muted-foreground">{sub}</p>}</div>
            <ChevronRight className="h-4 w-4 text-muted-foreground" />
          </li>
        ))}
      </ul>
      <div className="mt-6 flex gap-3 rounded-lg bg-muted px-4 py-3 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <p>これはデモ画面です。{USE_PHOTOS && <>掲載写真の出典は<Link to="/credits" className="underline">こちら</Link>。</>}画面上部の「観光客／運行事業者／ドライバー」で、それぞれの立場の画面に切り替えられます。</p>
      </div>
    </div>
  )
}
