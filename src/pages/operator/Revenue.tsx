import { useMemo, useState } from 'react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { Input } from '@/components/ui/form'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { PageHeader, Stat } from '@/components/common/misc'
import { driverReward, PAYMENT_LABEL, platformFee } from '@/lib/domain'
import { addDays, formatShort, monthKey, toISODate, todayISO, yen } from '@/lib/format'
import { routeText, useOp } from './helpers'

export default function Revenue() {
  const { operator, bookings, place } = useOp()
  const today = todayISO()
  const month = monthKey(today)
  const done = bookings.filter((b) => b.status === 'completed' && monthKey(b.date) === month)
  const gross = done.reduce((s, b) => s + b.fare, 0)
  const fee = done.reduce((s, b) => s + platformFee(b.fare, operator.feeRate), 0)
  const rewards = done.reduce((s, b) => s + driverReward(b.fare, operator.driverRewardRate), 0)
  const net = gross - fee - rewards - operator.monthlyFee

  // 30日分の日次売上
  const series = useMemo(() => Array.from({ length: 30 }, (_, i) => {
    const date = toISODate(addDays(new Date(), i - 29))
    const day = bookings.filter((b) => b.date === date && b.status === 'completed')
    return { date: formatShort(date).replace(/\(.\)/, ''), 運賃: day.reduce((s, b) => s + b.fare, 0), 手数料: day.reduce((s, b) => s + platformFee(b.fare, operator.feeRate), 0) }
  }), [bookings, operator.feeRate])

  // 仮説シミュレーター
  const [avg, setAvg] = useState('1500')
  const [cnt, setCnt] = useState('120')
  const a = Number(avg) || 0
  const c = Number(cnt) || 0
  const simFee = a * c * operator.feeRate
  const platformMonthly = simFee + operator.monthlyFee
  const breakeven = Math.ceil(operator.monthlyFee / Math.max(1, a * operator.feeRate))

  return (
    <div>
      <PageHeader title="売上・手数料" description="今月（完了した送迎）の売上と、プラットフォーム利用料を確認します。" />
      <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="運賃の合計" value={yen(gross)} sub={`${done.length}件・平均 ${yen(done.length ? gross / done.length : 0)}`} />
        <Stat label="システム手数料（8%）" value={yen(fee)} sub="運賃に対して" />
        <Stat label="月額プラットフォーム利用料" value={yen(operator.monthlyFee)} sub="固定" />
        <Stat label="ドライバー報酬の合計" value={yen(rewards)} sub={`報酬率 ${Math.round(operator.driverRewardRate * 100)}%`} />
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className="rounded-lg border bg-card p-4 xl:col-span-2">
          <h2 className="mb-1 font-bold">日次の運賃・手数料（直近30日）</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={series} margin={{ left: -10, right: 4, top: 8 }}>
                <CartesianGrid vertical={false} stroke="#e6e2d8" />
                <XAxis dataKey="date" tickLine={false} axisLine={false} fontSize={11} interval={4} />
                <YAxis tickLine={false} axisLine={false} fontSize={11} tickFormatter={(v) => `${v / 1000}k`} />
                <Tooltip formatter={(v) => yen(Number(v))} />
                <Area type="monotone" dataKey="運賃" stroke="#1f5c45" fill="#1f5c45" fillOpacity={0.12} strokeWidth={2} />
                <Area type="monotone" dataKey="手数料" stroke="#d9822b" fill="#d9822b" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-sm">今月の事業者収益（運賃 − 手数料 − ドライバー報酬 − 月額利用料）：<b className={net < 0 ? 'text-destructive' : ''}>{yen(net)}</b></p>
        </section>

        <section className="rounded-lg border bg-card p-4">
          <h2 className="mb-1 font-bold">料金モデルの試算</h2>
          <p className="mb-3 text-xs text-muted-foreground">現段階の仮説：月額30,000円＋手数料8%、平均乗車料金1,500円</p>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="mb-1 block text-xs">平均乗車料金（円）</label><Input type="number" value={avg} onChange={(e) => setAvg(e.target.value)} /></div>
            <div><label className="mb-1 block text-xs">月間の送迎件数</label><Input type="number" value={cnt} onChange={(e) => setCnt(e.target.value)} /></div>
          </div>
          <dl className="mt-4 divide-y text-sm">
            <div className="flex justify-between py-2"><dt className="text-muted-foreground">運賃の総額</dt><dd className="font-medium">{yen(a * c)}</dd></div>
            <div className="flex justify-between py-2"><dt className="text-muted-foreground">手数料（8%）</dt><dd className="font-medium">{yen(simFee)}</dd></div>
            <div className="flex justify-between py-2"><dt className="text-muted-foreground">月額利用料</dt><dd className="font-medium">{yen(operator.monthlyFee)}</dd></div>
            <div className="flex justify-between py-2"><dt className="font-bold">事業者の支払い合計</dt><dd className="font-bold">{yen(platformMonthly)}</dd></div>
          </dl>
          <p className="mt-2 text-xs text-muted-foreground">手数料が月額利用料と並ぶのは、月およそ {breakeven}件 の送迎です。</p>
        </section>
      </div>

      <section className="mt-5 rounded-lg border bg-card">
        <div className="border-b px-4 py-3"><h2 className="font-bold">最近の精算明細</h2></div>
        <Table>
          <THead><TR><TH>日付</TH><TH>予約番号</TH><TH>ルート</TH><TH>決済</TH><TH className="text-right">運賃</TH><TH className="text-right">手数料</TH><TH className="text-right">ドライバー報酬</TH></TR></THead>
          <TBody>
            {bookings.filter((b) => b.status === 'completed').sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).slice(0, 12).map((b) => (
              <TR key={b.id}>
                <TD className="whitespace-nowrap">{formatShort(b.date)} {b.time}</TD><TD className="text-xs text-muted-foreground">{b.code}</TD><TD>{routeText(place, b)}</TD><TD className="text-xs">{PAYMENT_LABEL[b.paymentMethod]}</TD>
                <TD className="text-right tabular-nums">{yen(b.fare)}</TD><TD className="text-right tabular-nums">{yen(platformFee(b.fare, operator.feeRate))}</TD><TD className="text-right tabular-nums">{yen(driverReward(b.fare, operator.driverRewardRate))}</TD>
              </TR>
            ))}
          </TBody>
        </Table>
      </section>
      <p className="mt-3 text-xs text-muted-foreground">料金・手数料率はデモ用の仮説値です。実際の契約条件とは異なります。</p>
    </div>
  )
}
