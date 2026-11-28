import { useMemo, useState } from 'react'
import { Check, Search } from 'lucide-react'
import { useDb } from '@/services/db'
import { CATEGORY_LABEL } from '@/lib/domain'
import type { Place, PlaceCategory } from '@/types'
import { Dialog, DialogContent } from '@/components/ui/dialog'
import { Input } from '@/components/ui/form'
import { Badge } from '@/components/ui/badge'
import { SceneImage } from '@/components/common/SceneImage'
import { cn } from '@/lib/utils'

const FILTERS: ('all' | PlaceCategory)[] = ['all', 'sightseeing', 'lodging', 'restaurant', 'station']

export function PlacePickerDialog({
  open,
  onOpenChange,
  title,
  selectedId,
  disabledId,
  onSelect,
  only,
}: {
  open: boolean
  onOpenChange: (v: boolean) => void
  title: string
  selectedId?: string
  disabledId?: string
  onSelect: (p: Place) => void
  /** 選べる種別を限定する (例: 宿泊先のみ) */
  only?: PlaceCategory[]
}) {
  const { places, areas } = useDb()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<'all' | PlaceCategory>('all')

  const list = useMemo(() => {
    const term = q.trim().toLowerCase()
    return places
      .filter((p) => !only || only.includes(p.category))
      .filter((p) => (cat === 'all' ? true : p.category === cat))
      .filter((p) => !term || [p.name, p.address, ...p.tags, CATEGORY_LABEL[p.category]].join(' ').toLowerCase().includes(term))
  }, [places, q, cat, only])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent title={title} description="観光スポット・宿・飲食店・駅から選べます。" className="sm:max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="場所の名前・住所で検索" className="pl-9" aria-label="場所を検索" />
        </div>
        <div className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {FILTERS.filter((f) => f === 'all' || !only || only.includes(f)).map((f) => (
            <button
              key={f}
              onClick={() => setCat(f)}
              className={cn('shrink-0 rounded-full border px-3.5 py-1.5 text-sm', cat === f ? 'border-primary bg-primary text-primary-foreground' : 'bg-card hover:bg-muted')}
            >
              {f === 'all' ? 'すべて' : CATEGORY_LABEL[f]}
            </button>
          ))}
        </div>
        <ul className="mt-3 divide-y">
          {list.map((p) => {
            const area = areas.find((a) => a.id === p.areaId)
            const unavailable = area?.status !== 'active' || !p.pickupEnabled
            const disabled = unavailable || p.id === disabledId
            return (
              <li key={p.id}>
                <button
                  disabled={disabled}
                  onClick={() => {
                    onSelect(p)
                    onOpenChange(false)
                  }}
                  className="flex w-full items-center gap-3 py-3 text-left disabled:opacity-45"
                >
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md">
                    <SceneImage kind={p.scene} photoUrl={p.photoUrl} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {CATEGORY_LABEL[p.category]}・{area?.name}
                    </p>
                  </div>
                  {p.id === disabledId ? (
                    <Badge>選択済み</Badge>
                  ) : unavailable ? (
                    <Badge tone="amber">{area?.status === 'preparing' ? '準備中' : '現在利用不可'}</Badge>
                  ) : selectedId === p.id ? (
                    <Check className="h-5 w-5 text-primary" />
                  ) : null}
                </button>
              </li>
            )
          })}
          {list.length === 0 && (
            <li className="py-8 text-center text-sm text-muted-foreground">
              「{q}」に一致する乗降場所がありません。
              <br />
              住所での直接指定は、今後の対応予定です。近くの駅・施設から選んでください。
            </li>
          )}
        </ul>
      </DialogContent>
    </Dialog>
  )
}
