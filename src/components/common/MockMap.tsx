/** 地図のモック (外部API非接続)。緯度経度を簡易投影して SVG に描画する。 */
import type { Place } from '@/types'
import { cn } from '@/lib/utils'

const B = { latMax: 35.32, latMin: 35.24, lngMin: 140.28, lngMax: 140.45 }
const W = 800
const H = 520
const proj = (p: Pick<Place, 'lat' | 'lng'>) => ({
  x: ((p.lng - B.lngMin) / (B.lngMax - B.lngMin)) * W,
  y: ((B.latMax - p.lat) / (B.latMax - B.latMin)) * H,
})

const COLORS: Record<Place['category'], string> = { station: '#1f5c45', sightseeing: '#d9822b', restaurant: '#b8473a', lodging: '#4a6fa5' }

export function MockMap({
  places,
  from,
  to,
  progress,
  className,
  showAll = true,
  onPick,
}: {
  places: Place[]
  from?: Place
  to?: Place
  /** 0..1: 車両アイコンの位置 */
  progress?: number
  className?: string
  showAll?: boolean
  onPick?: (p: Place) => void
}) {
  const a = from && proj(from)
  const b = to && proj(to)
  let route = ''
  let car: { x: number; y: number } | undefined
  if (a && b) {
    const cx = (a.x + b.x) / 2 + (b.y - a.y) * 0.18
    const cy = (a.y + b.y) / 2 - (b.x - a.x) * 0.18
    route = `M${a.x} ${a.y} Q${cx} ${cy} ${b.x} ${b.y}`
    if (progress !== undefined) {
      const t = progress
      car = { x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * cx + t * t * b.x, y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * cy + t * t * b.y }
    }
  }
  return (
    <div className={cn('relative overflow-hidden rounded-lg border bg-[#e9efe4]', className)}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="h-full w-full" role="img" aria-label="地図（デモ表示）">
        <rect width={W} height={H} fill="#e9efe4" />
        <path d="M0 330q140-50 260-10t210-70 330-20v290H0z" fill="#dfe8d6" />
        <path d="M800 0L790 40 765 90 730 200 700 300 672 400 655 470 650 520H800z" fill="#bcd8e0" />
        <g fill="none" stroke="#fff" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 470C200 440 330 430 420 400S600 300 680 260 740 120 740 90" />
          <path d="M40 150C160 190 260 260 330 330S470 450 650 465" />
          <path d="M240 520C260 420 300 300 330 330" />
        </g>
        <g fill="none" stroke="#d6dccf" strokeWidth="2">
          <path d="M40 470C200 440 330 430 420 400S600 300 680 260 740 120 740 90" />
          <path d="M40 150C160 190 260 260 330 330S470 450 650 465" />
        </g>
        <path d="M0 0h110q-30 60-20 120T0 180z" fill="#cfdcc4" />
        {route && (
          <>
            <path d={route} fill="none" stroke="#fff" strokeWidth="10" strokeLinecap="round" />
            <path d={route} fill="none" stroke="#1f5c45" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 11" />
          </>
        )}
        {showAll &&
          places.map((p) => {
            const { x, y } = proj(p)
            const active = p.id === from?.id || p.id === to?.id
            if (active) return null
            return (
              <g key={p.id} transform={`translate(${x} ${y})`} onClick={() => onPick?.(p)} className={onPick ? 'cursor-pointer' : undefined}>
                <circle r="9" fill={COLORS[p.category]} stroke="#fff" strokeWidth="3" />
                <title>{p.name}</title>
              </g>
            )
          })}
        {[from, to].map((p, i) => {
          if (!p) return null
          const { x, y } = proj(p)
          const label = i === 0 ? '出発' : '到着'
          const color = i === 0 ? '#1f5c45' : '#d9822b'
          return (
            <g key={p.id} transform={`translate(${x} ${y})`}>
              <path d="M0 0c-18-22-26-32-26-46a26 26 0 0 1 52 0c0 14-8 24-26 46z" transform="translate(0 4)" fill={color} stroke="#fff" strokeWidth="3" />
              <circle cy="-42" r="9" fill="#fff" />
              <g transform="translate(0 -72)">
                <rect x={-p.name.length * 7.5 - 30} y="-14" width={p.name.length * 15 + 60} height="28" rx="14" fill="#fff" stroke={color} strokeWidth="2" />
                <text textAnchor="middle" y="6" fontSize="15" fontWeight="700" fill="#22302a">
                  {label}：{p.name}
                </text>
              </g>
            </g>
          )
        })}
        {car && (
          <g transform={`translate(${car.x} ${car.y})`}>
            <circle r="17" fill="#d9822b" stroke="#fff" strokeWidth="4" />
            <path d="M-8 3v-6l3-4h10l3 4v6zM-5 5h2M3 5h2" fill="#fff" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round" />
          </g>
        )}
      </svg>
      <span className="absolute bottom-2 right-2 rounded bg-white/90 px-2 py-0.5 text-[10px] text-muted-foreground">地図はデモ表示です</span>
    </div>
  )
}
