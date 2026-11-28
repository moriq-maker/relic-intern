import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts'
import { PageHeader, Stat } from '@/components/common/misc'
import { CATEGORY_LABEL } from '@/lib/domain'
import { useOp } from './helpers'

const COLORS = ['#1f5c45', '#d9822b', '#4a6fa5', '#b8473a', '#8aa58f']

function Card({ title, children, sub }: { title: string; children: React.ReactNode; sub?: string }) {
  return <section className="rounded-lg border bg-card p-4"><h2 className="font-bold">{title}</h2>{sub && <p className="text-xs text-muted-foreground">{sub}</p>}<div className="mt-2 h-60">{children}</div></section>
}

export default function Analytics() {
  const { bookings, place, tourist } = useOp()
  const valid = bookings.filter((b) => b.status === 'completed')
  const all = bookings.filter((b) => b.status !== 'rejected')

  const data = useMemo(() => {
    const hours = Array.from({ length: 10 }, (_, i) => ({ name: `${8 + i}時`, 件数: valid.filter((b) => Math.floor(Number(b.time.slice(0, 2))) === 8 + i).length }))
    const wd = ['日', '月', '火', '水', '木', '金', '土'].map((n, i) => ({ name: n, 件数: valid.filter((b) => new Date(b.date).getDay() === i).length }))
    const cat = Object.entries(valid.reduce<Record<string, number>>((m, b) => { const k = CATEGORY_LABEL[place(b.destinationId).category]; m[k] = (m[k] ?? 0) + 1; return m }, {})).map(([name, value]) => ({ name, value }))
    const dest = Object.entries(valid.reduce<Record<string, number>>((m, b) => { const k = place(b.destinationId).name; m[k] = (m[k] ?? 0) + 1; return m }, {})).map(([name, 件数]) => ({ name, 件数 })).sort((a, b) => b.件数 - a.件数).slice(0, 6)
    const home = Object.entries(valid.reduce<Record<string, number>>((m, b) => { const k = tourist(b.touristId)?.homeCity ?? '不明'; m[k] = (m[k] ?? 0) + 1; return m }, {})).map(([name, 件数]) => ({ name, 件数 })).sort((a, b) => b.件数 - a.件数).slice(0, 6)
    const pax = valid.reduce((s, b) => s + b.passengers, 0)
    const users = new Set(valid.map((b) => b.touristId))
    const repeat = [...users].filter((id) => valid.filter((b) => b.touristId === id).length >= 2).length
    const cancel = all.filter((b) => b.status === 'cancelled').length
    return { hours, wd, cat, dest, home, pax, users: users.size, repeat, cancel }
  }, [valid, all, place, tourist])

  return (
    <div>
      <PageHeader title="観光客の利用状況分析" description="完了した送迎をもとに、需要の傾向を確認します（直近30日）。" />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="送迎完了件数" value={`${valid.length}件`} />
        <Stat label="延べ乗車人数" value={`${data.pax}名`} sub={`1件あたり平均 ${(data.pax / Math.max(1, valid.length)).toFixed(1)}名`} />
        <Stat label="リピート率" value={`${Math.round((data.repeat / Math.max(1, data.users)) * 100)}%`} sub={`利用者 ${data.users}名中 ${data.repeat}名が2回以上`} />
        <Stat label="キャンセル率" value={`${Math.round((data.cancel / Math.max(1, all.length)) * 100)}%`} sub={`${data.cancel}件`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="時間帯別の利用" sub="乗車時刻ごとの件数">
          <ResponsiveContainer><BarChart data={data.hours} margin={{ left: -20, top: 8 }}><CartesianGrid vertical={false} stroke="#e6e2d8" /><XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} /><Tooltip cursor={{ fill: '#f3f1ea' }} /><Bar dataKey="件数" fill="#1f5c45" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer>
        </Card>
        <Card title="曜日別の利用">
          <ResponsiveContainer><BarChart data={data.wd} margin={{ left: -20, top: 8 }}><CartesianGrid vertical={false} stroke="#e6e2d8" /><XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={11} /><YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} /><Tooltip cursor={{ fill: '#f3f1ea' }} /><Bar dataKey="件数" fill="#d9822b" radius={[3, 3, 0, 0]} /></BarChart></ResponsiveContainer>
        </Card>
        <Card title="目的地ランキング">
          <ResponsiveContainer><BarChart data={data.dest} layout="vertical" margin={{ left: 40, right: 10 }}><CartesianGrid horizontal={false} stroke="#e6e2d8" /><XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} /><YAxis type="category" dataKey="name" tickLine={false} axisLine={false} fontSize={11} width={120} /><Tooltip cursor={{ fill: '#f3f1ea' }} /><Bar dataKey="件数" fill="#1f5c45" radius={[0, 3, 3, 0]} /></BarChart></ResponsiveContainer>
        </Card>
        <Card title="目的地の種別">
          <ResponsiveContainer><PieChart><Pie data={data.cat} dataKey="value" nameKey="name" innerRadius={50} outerRadius={85} paddingAngle={2}>{data.cat.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} /></PieChart></ResponsiveContainer>
        </Card>
        <Card title="お客様の居住地" sub="どの地域から訪れているか">
          <ResponsiveContainer><BarChart data={data.home} layout="vertical" margin={{ left: 20, right: 10 }}><CartesianGrid horizontal={false} stroke="#e6e2d8" /><XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} fontSize={11} /><YAxis type="category" dataKey="name" tickLine={false} axisLine={false} fontSize={11} width={70} /><Tooltip cursor={{ fill: '#f3f1ea' }} /><Bar dataKey="件数" fill="#4a6fa5" radius={[0, 3, 3, 0]} /></BarChart></ResponsiveContainer>
        </Card>
      </div>
    </div>
  )
}
