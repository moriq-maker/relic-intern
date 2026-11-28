import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, Input, Select, Switch } from '@/components/ui/form'
import { PageHeader, KV } from '@/components/common/misc'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/toast'
import { useOp } from './helpers'
import { yen } from '@/lib/format'

export default function Settings() {
  const { operator } = useOp()
  const toast = useToast()
  const [name, setName] = useState(operator.name)
  const [phone, setPhone] = useState(operator.phone)
  const [email, setEmail] = useState(operator.email)
  const [rate, setRate] = useState(String(Math.round(operator.driverRewardRate * 100)))
  const [busy, setBusy] = useState(false)

  const save = async () => {
    setBusy(true)
    await api.saveOperator(operator.id, { name, phone, email, driverRewardRate: Number(rate) / 100 })
    setBusy(false)
    toast('設定を保存しました')
  }

  return (
    <div className="max-w-3xl">
      <PageHeader title="事業者設定" description="運行事業者の基本情報と、予約・報酬のルールを設定します。" />
      <section className="rounded-lg border bg-card p-5">
        <h2 className="mb-4 font-bold">基本情報</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="事業者名" className="sm:col-span-2"><Input value={name} onChange={(e) => setName(e.target.value)} /></Field>
          <Field label="電話番号"><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></Field>
          <Field label="メールアドレス"><Input value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        </div>
        <dl className="mt-4 divide-y border-t"><KV label="事業者区分">{operator.type}</KV><KV label="運行の根拠">{operator.licenseNote}</KV></dl>
      </section>

      <section className="mt-5 rounded-lg border bg-card p-5">
        <h2 className="mb-4 font-bold">予約・報酬のルール</h2>
        <div className="flex items-start justify-between gap-4 border-b pb-4">
          <div><p className="text-sm font-medium">予約を自動で承認する</p><p className="text-xs text-muted-foreground">オフの場合は、運行事業者が1件ずつ承認します。</p></div>
          <Switch checked={operator.autoApprove} label="自動承認" onChange={(v) => { api.saveOperator(operator.id, { autoApprove: v }); toast(v ? '自動承認をオンにしました' : '自動承認をオフにしました') }} />
        </div>
        <Field label="ドライバー報酬率" hint="運賃に対する割合。募集作成時の報酬の目安に使われます。" className="pt-4 sm:max-w-xs">
          <Select value={rate} onChange={(e) => setRate(e.target.value)}>{[60, 65, 70, 75, 80].map((r) => <option key={r} value={r}>{r}%</option>)}</Select>
        </Field>
      </section>

      <section className="mt-5 rounded-lg border bg-card px-5 py-3">
        <h2 className="pb-1 pt-2 font-bold">プラットフォーム利用料（仮説）</h2>
        <dl className="divide-y"><KV label="月額利用料">{yen(operator.monthlyFee)}</KV><KV label="システム利用手数料">{Math.round(operator.feeRate * 100)}%（運賃に対して）</KV></dl>
        <p className="pb-2 pt-1 text-xs text-muted-foreground">現段階の仮説値です。契約により変更される場合があります。</p>
      </section>
      <div className="mt-5 flex justify-end"><Button loading={busy} onClick={save}>変更を保存</Button></div>
    </div>
  )
}
