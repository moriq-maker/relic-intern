import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { RotateCcw, SlidersHorizontal, Smartphone, Building2, Car } from 'lucide-react'
import type { Role } from '@/types'
import { api } from '@/services/api'
import { resetState, useDb } from '@/services/db'
import { cn } from '@/lib/utils'
import { Dialog, DialogContent, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/form'
import { useToast } from '@/components/ui/toast'

const ROLES: { id: Role; label: string; short: string; home: string; Icon: typeof Car }[] = [
  { id: 'tourist', label: '観光客', short: '観光客', home: '/', Icon: Smartphone },
  { id: 'operator', label: '運行事業者', short: '事業者', home: '/operator', Icon: Building2 },
  { id: 'driver', label: 'ドライバー', short: 'ドライバー', home: '/driver', Icon: Car },
]

export function DemoBar() {
  const s = useDb()
  const nav = useNavigate()
  const loc = useLocation()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const current = loc.pathname.startsWith('/operator') ? 'operator' : loc.pathname.startsWith('/driver') ? 'driver' : 'tourist'

  const go = (r: (typeof ROLES)[number]) => {
    api.switchRole(r.id)
    nav(r.home)
  }

  return (
    <div className="sticky top-0 z-40 border-b border-white/10 bg-[#1b2a24] text-white print:hidden">
      <div className="mx-auto flex h-10 max-w-[1600px] items-center justify-between gap-2 px-3 text-xs">
        <span className="hidden shrink-0 rounded bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-foreground sm:inline">DEMO</span>
        <div role="tablist" aria-label="デモ用の権限切り替え" className="flex flex-1 items-center gap-0.5 sm:flex-none">
          {ROLES.map((r) => (
            <button
              key={r.id}
              role="tab"
              aria-selected={current === r.id}
              onClick={() => go(r)}
              className={cn(
                'flex flex-1 items-center justify-center gap-1.5 rounded px-2.5 py-1.5 font-medium transition-colors sm:flex-none',
                current === r.id ? 'bg-white text-[#1b2a24]' : 'text-white/70 hover:bg-white/10 hover:text-white',
              )}
            >
              <r.Icon className="h-3.5 w-3.5" />
              <span className="sm:hidden">{r.short}</span>
              <span className="hidden sm:inline">{r.label}</span>
            </button>
          ))}
        </div>
        <span className="hidden flex-1 truncate px-3 text-white/60 lg:block">サンプルデータによるデモ画面です。実際の運行・料金とは異なります。</span>
        <button onClick={() => setOpen(true)} className="flex shrink-0 items-center gap-1.5 rounded px-2 py-1.5 text-white/80 hover:bg-white/10" aria-label="デモ設定を開く">
          <SlidersHorizontal className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">デモ設定</span>
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent title="デモ設定" description="デモをスムーズに進めるための操作です。">
          <div className="space-y-5 text-foreground">
            <div>
              <p className="mb-2 text-sm font-medium">ドライバーとして見る人</p>
              <div className="grid gap-2">
                {[
                  ['d-1', '鈴木 和夫さん', '承認済み・稼働中'],
                  ['d-7', '山本 健太さん', '審査中'],
                  ['d-9', '新規ドライバー', '未登録（登録フォームから開始）'],
                ].map(([id, name, sub]) => (
                  <button
                    key={id}
                    onClick={() => {
                      api.switchRole('driver', { driverId: id })
                      nav('/driver')
                      setOpen(false)
                    }}
                    className={cn('flex items-center justify-between rounded-md border px-3 py-2.5 text-left text-sm hover:bg-muted', s.session.driverId === id && current === 'driver' && 'border-primary bg-primary-soft')}
                  >
                    <span className="font-medium">{name}</span>
                    <span className="text-xs text-muted-foreground">{sub}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-start justify-between gap-4 rounded-md border p-3">
              <div>
                <p className="text-sm font-medium">決済エラーを発生させる</p>
                <p className="mt-0.5 text-xs text-muted-foreground">予約確定時にエラー画面の動きを確認できます（現地払いは対象外）。</p>
              </div>
              <Switch checked={s.simulatePaymentError} onChange={api.setSimulatePaymentError} label="決済エラー" />
            </div>
            <div className="flex items-start justify-between gap-4 rounded-md border p-3">
              <div>
                <p className="text-sm font-medium">デモデータを初期状態に戻す</p>
                <p className="mt-0.5 text-xs text-muted-foreground">操作した予約・配車・応募の内容がすべてリセットされます。</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  resetState()
                  toast('デモデータを初期状態に戻しました')
                  setOpen(false)
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                リセット
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setOpen(false)}>閉じる</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
