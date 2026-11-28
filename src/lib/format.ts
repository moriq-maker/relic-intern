const WD = ['日', '月', '火', '水', '木', '金', '土']

export const yen = (n: number) => `¥${Math.round(n).toLocaleString('ja-JP')}`

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d)
  r.setDate(r.getDate() + n)
  return r
}

export const todayISO = () => toISODate(new Date())

export function weekdayOf(iso: string): number {
  return parseISODate(iso).getDay()
}

export function formatDate(iso: string, opts: { year?: boolean } = {}): string {
  const d = parseISODate(iso)
  const base = `${d.getMonth() + 1}月${d.getDate()}日(${WD[d.getDay()]})`
  return opts.year ? `${d.getFullYear()}年${base}` : base
}

export function formatShort(iso: string): string {
  const d = parseISODate(iso)
  return `${d.getMonth() + 1}/${d.getDate()}(${WD[d.getDay()]})`
}

export function relativeDay(iso: string): string {
  const t = todayISO()
  if (iso === t) return '本日'
  if (iso === toISODate(addDays(new Date(), 1))) return '明日'
  if (iso === toISODate(addDays(new Date(), -1))) return '昨日'
  return formatDate(iso)
}

export function timeToMin(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export function minToTime(min: number): string {
  const h = Math.floor(min / 60)
  const m = min % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

export function addMinutes(t: string, n: number): string {
  return minToTime(timeToMin(t) + n)
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso)
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export function monthKey(iso: string): string {
  return iso.slice(0, 7)
}
