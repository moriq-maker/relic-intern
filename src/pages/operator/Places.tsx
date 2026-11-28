import { useState } from 'react'
import { MockMap } from '@/components/common/MockMap'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/form'
import { Table, TBody, TD, TH, THead, TR } from '@/components/ui/table'
import { PageHeader } from '@/components/common/misc'
import { api } from '@/services/api'
import { useToast } from '@/components/ui/toast'
import { CATEGORY_LABEL } from '@/lib/domain'
import { cn } from '@/lib/utils'
import { useOp } from './helpers'

const WD = ['日', '月', '火', '水', '木', '金', '土']

export default function Places() {
  const { db, operator } = useOp()
  const toast = useToast()
  const [sel, setSel] = useState<string | null>(null)
  const areas = db.areas.filter((a) => operator.areaIds.includes(a.id))
  const places = db.places.filter((p) => operator.areaIds.includes(p.areaId))
  const selected = db.places.find((p) => p.id === sel)

  return (
    <div>
      <PageHeader title="送迎エリア・乗降場所" description="観光客が選べるエリアと乗降場所を管理します。" />
      <div className="grid gap-5 xl:grid-cols-[1fr_420px]">
        <div className="space-y-5">
          <section className="rounded-lg border bg-card">
            <div className="border-b px-4 py-3"><h2 className="font-bold">送迎エリア</h2></div>
            <ul className="divide-y">
              {areas.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{a.name} {a.status === 'active' ? <Badge tone="green">受付中</Badge> : <Badge tone="amber">{a.status === 'suspended' ? '受付停止' : '準備中'}</Badge>}</p>
                    <p className="text-xs text-muted-foreground">運行 {a.serviceStart}〜{a.serviceEnd}／定休日 {a.closedWeekdays.map((w) => WD[w]).join('・') || 'なし'}／乗降場所 {places.filter((p) => p.areaId === a.id).length}か所</p>
                  </div>
                  <label className="flex items-center gap-2 text-sm">予約受付<Switch checked={a.status === 'active'} label={`${a.name}の受付`} onChange={(v) => { api.saveArea(a.id, { status: v ? 'active' : 'suspended' }); toast(v ? `${a.name}の予約受付を再開しました` : `${a.name}の予約受付を停止しました`) }} /></label>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-lg border bg-card">
            <div className="border-b px-4 py-3"><h2 className="font-bold">乗降場所（{places.length}か所）</h2><p className="text-xs text-muted-foreground">オフにすると、観光客の乗降場所の選択肢に表示されません。</p></div>
            <Table>
              <THead><TR><TH>名称</TH><TH>種別</TH><TH>エリア</TH><TH>利用可</TH></TR></THead>
              <TBody>
                {places.map((p) => (
                  <TR key={p.id} onClick={() => setSel(p.id)} className={cn('cursor-pointer hover:bg-muted/40', sel === p.id && 'bg-primary-soft')}>
                    <TD className="font-medium">{p.name}</TD>
                    <TD><Badge>{CATEGORY_LABEL[p.category]}</Badge></TD>
                    <TD className="text-xs text-muted-foreground">{areas.find((a) => a.id === p.areaId)?.name}</TD>
                    <TD onClick={(e) => e.stopPropagation()}><Switch checked={p.pickupEnabled} label={`${p.name}を利用可にする`} onChange={(v) => { api.savePlace(p.id, { pickupEnabled: v }); toast(`${p.name}を${v ? '利用可' : '利用停止'}にしました`) }} /></TD>
                  </TR>
                ))}
              </TBody>
            </Table>
          </section>
        </div>
        <div className="xl:sticky xl:top-28 xl:self-start">
          <MockMap places={places} to={selected} showAll className="aspect-[4/3]" onPick={(p) => setSel(p.id)} />
          {selected && <div className="mt-3 rounded-lg border bg-card p-4 text-sm"><p className="font-bold">{selected.name}</p><p className="mt-1 text-muted-foreground">{selected.description}</p><p className="mt-2 text-xs text-muted-foreground">{selected.address}</p></div>}
          <p className="mt-3 text-xs text-muted-foreground">緑：駅／橙：観光／赤：飲食／青：宿泊（地図はデモ表示）</p>
        </div>
      </div>
    </div>
  )
}
