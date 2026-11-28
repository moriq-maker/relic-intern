import { useState } from 'react'
import { CheckCircle2, Circle, Clock, XCircle } from 'lucide-react'
import { useCurrentDriver } from '@/hooks/data'
import { api } from '@/services/api'
import { Button } from '@/components/ui/button'
import { Alert } from '@/components/ui/alert'
import { Field, Input, Select, Textarea } from '@/components/ui/form'
import { useToast } from '@/components/ui/toast'
import { useDb } from '@/services/db'
import { cn } from '@/lib/utils'

const QUALS = ['普通自動車免許', '普通自動車第二種免許', '自家用有償旅客運送 運転者講習 修了', '応急手当講習 修了']
const WD = ['日', '月', '火', '水', '木', '金', '土']

/** 未登録・審査中・見送りのドライバーに表示する画面 */
export function RegistrationFlow() {
  const d = useCurrentDriver()
  const [editing, setEditing] = useState(false)
  if (d.status === 'draft' || editing) return <RegisterForm onDone={() => setEditing(false)} />
  return <ReviewStatus onEdit={() => setEditing(true)} />
}

function ReviewStatus({ onEdit }: { onEdit: () => void }) {
  const d = useCurrentDriver()
  const { operators } = useDb()
  const op = operators.find((o) => o.id === d.operatorId)!
  const rejected = d.status === 'rejected'
  const suspended = d.status === 'suspended'
  const steps = [
    { t: '登録を申し込みました', done: true },
    { t: '書類・資格の確認', done: !rejected && !suspended, active: d.status === 'pending' },
    { t: `${op.name}による承認`, done: false, active: false },
    { t: '稼働開始', done: false },
  ]
  return (
    <div className="px-4 pt-6">
      <h1 className="text-2xl font-bold">登録・審査の状況</h1>
      {d.status === 'pending' && (
        <div className="mt-4 flex items-start gap-3 rounded-xl bg-warning p-4 text-warning-foreground">
          <Clock className="mt-1 h-6 w-6 shrink-0" />
          <div><p className="text-lg font-bold">審査中です</p><p className="mt-1">運行事業者が内容を確認しています。結果が出るまで、お待ちください（通常2〜3営業日）。</p></div>
        </div>
      )}
      {rejected && (
        <Alert tone="error" title="今回は承認を見送りました" className="mt-4 text-base">{d.reviewNote}<div className="mt-3"><Button size="lg" onClick={onEdit}>内容を直して、もう一度申請する</Button></div></Alert>
      )}
      {suspended && <Alert tone="warning" title="稼働を一時停止しています" className="mt-4 text-base">詳しくは運行事業者（{op.phone}）へお問い合わせください。</Alert>}

      <ol className="mt-6 space-y-5">
        {steps.map((s, i) => (
          <li key={s.t} className="flex items-start gap-3">
            {s.done ? <CheckCircle2 className="h-7 w-7 text-primary" /> : rejected && i === 1 ? <XCircle className="h-7 w-7 text-destructive" /> : s.active ? <Clock className="h-7 w-7 text-accent" /> : <Circle className="h-7 w-7 text-input" />}
            <span className={cn('pt-0.5 text-lg', s.done || s.active ? 'font-bold' : 'text-muted-foreground')}>{s.t}</span>
          </li>
        ))}
      </ol>

      <div className="mt-8 rounded-xl border bg-card p-4 text-base leading-relaxed">
        <p className="font-bold">登録した内容</p>
        <p className="mt-1">{d.name}（{d.age}歳）／{d.vehicleName}<br />稼働希望：{d.weekdays.map((w) => WD[w]).join('・') || '未設定'}</p>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">ドライバーは、運行主体（{op.name}）の審査・承認後に稼働できます。</p>
    </div>
  )
}

function RegisterForm({ onDone }: { onDone: () => void }) {
  const d = useCurrentDriver()
  const toast = useToast()
  const [f, setF] = useState({
    name: d.name, age: d.age ? String(d.age) : '', phone: d.phone, vehicleName: d.vehicleName, plate: d.plate, capacity: d.capacity,
    qualifications: d.qualifications, weekdays: d.weekdays, note: d.note ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [agree, setAgree] = useState(false)

  const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

  const submit = async () => {
    const e: Record<string, string> = {}
    if (!f.name.trim()) e.name = 'お名前を入力してください'
    const age = Number(f.age)
    if (!age || age < 18 || age > 90) e.age = '年齢を正しく入力してください'
    if (!/^[0-9-]{10,13}$/.test(f.phone)) e.phone = '電話番号を入力してください（例：090-1234-5678）'
    if (!f.vehicleName.trim()) e.vehicleName = '車の名前を入力してください'
    if (!f.plate.trim()) e.plate = 'ナンバーを入力してください'
    if (!f.qualifications.includes('普通自動車免許') && !f.qualifications.includes('普通自動車第二種免許')) e.qualifications = '運転免許を選んでください'
    if (!f.weekdays.length) e.weekdays = '働ける曜日を1つ以上選んでください'
    setErrors(e)
    if (Object.keys(e).length) return
    setBusy(true)
    await api.registerDriver(d.id, { ...f, age, note: f.note || undefined })
    setBusy(false)
    toast('登録を申し込みました。審査をお待ちください')
    onDone()
  }

  return (
    <div className="px-4 pt-6">
      <h1 className="text-2xl font-bold">ドライバー登録</h1>
      <p className="mt-1 text-base text-muted-foreground">5分ほどで入力できます。入力後、運行事業者が内容を確認します。</p>
      {Object.keys(errors).length > 0 && <Alert tone="error" className="mt-4 text-base">赤い文字の項目を直してください。</Alert>}
      <div className="mt-5 space-y-5">
        <Field label="お名前" error={errors.name}><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="例：山田 太郎" /></Field>
        <Field label="年齢" error={errors.age}><Input inputMode="numeric" value={f.age} onChange={(e) => setF({ ...f, age: e.target.value })} placeholder="例：62" /></Field>
        <Field label="電話番号" error={errors.phone}><Input inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="090-1234-5678" /></Field>
        <Field label="お持ちの車" error={errors.vehicleName}><Input value={f.vehicleName} onChange={(e) => setF({ ...f, vehicleName: e.target.value })} placeholder="例：トヨタ シエンタ" /></Field>
        <Field label="ナンバー" error={errors.plate}><Input value={f.plate} onChange={(e) => setF({ ...f, plate: e.target.value })} placeholder="例：千葉 500 あ 12-34" /></Field>
        <Field label="乗れる人数（運転手を除く）"><Select value={f.capacity} onChange={(e) => setF({ ...f, capacity: Number(e.target.value) })}>{[3, 4, 5, 6, 7].map((n) => <option key={n} value={n}>{n}名</option>)}</Select></Field>

        <fieldset>
          <legend className="mb-2 font-medium">免許・講習（あてはまるもの）</legend>
          <div className="space-y-2">
            {QUALS.map((q) => (
              <label key={q} className={cn('flex items-center gap-3 rounded-xl border bg-card px-4 py-4 text-base', f.qualifications.includes(q) && 'border-primary bg-primary-soft')}>
                <input type="checkbox" className="h-6 w-6 accent-[hsl(158_48%_22%)]" checked={f.qualifications.includes(q)} onChange={() => setF({ ...f, qualifications: toggle(f.qualifications, q) })} />{q}
              </label>
            ))}
          </div>
          {errors.qualifications && <p className="mt-1 text-sm font-medium text-destructive">{errors.qualifications}</p>}
          <p className="mt-2 text-sm text-muted-foreground">※ 証明書の確認は、運行事業者が別途行います（デモでは省略）。</p>
        </fieldset>

        <fieldset>
          <legend className="mb-2 font-medium">働ける曜日</legend>
          <div className="grid grid-cols-7 gap-1.5">
            {WD.map((w, i) => (
              <button key={w} type="button" aria-pressed={f.weekdays.includes(i)} onClick={() => setF({ ...f, weekdays: toggle(f.weekdays, i).sort() })}
                className={cn('h-14 rounded-xl border text-lg font-bold', f.weekdays.includes(i) ? 'border-primary bg-primary text-primary-foreground' : 'bg-card')}>{w}</button>
            ))}
          </div>
          {errors.weekdays && <p className="mt-1 text-sm font-medium text-destructive">{errors.weekdays}</p>}
        </fieldset>

        <Field label="ひとこと（任意）"><Textarea value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="自己紹介や希望など" /></Field>
        <label className="flex items-start gap-3 text-base">
          <input type="checkbox" className="mt-1 h-6 w-6 accent-[hsl(158_48%_22%)]" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
          運行事業者による審査・承認後に稼働することに同意します。
        </label>
        <Button size="xl" className="w-full" disabled={!agree} loading={busy} onClick={submit}>この内容で申し込む</Button>
      </div>
    </div>
  )
}
