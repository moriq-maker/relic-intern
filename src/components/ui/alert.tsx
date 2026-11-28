import { AlertTriangle, Info, XCircle, CheckCircle2 } from 'lucide-react'
import { cn } from '@/lib/utils'

const tones = {
  info: { cls: 'bg-primary-soft text-primary border-primary/20', Icon: Info },
  warning: { cls: 'bg-warning text-warning-foreground border-amber-300', Icon: AlertTriangle },
  error: { cls: 'bg-red-50 text-red-800 border-red-200', Icon: XCircle },
  success: { cls: 'bg-primary-soft text-primary border-primary/20', Icon: CheckCircle2 },
}

export function Alert({ tone = 'info', title, children, className, action }: { tone?: keyof typeof tones; title?: string; children?: React.ReactNode; className?: string; action?: React.ReactNode }) {
  const { cls, Icon } = tones[tone]
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex items-start gap-3 rounded-lg border px-4 py-3 text-sm', cls, className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5', 'leading-relaxed')}>{children}</div>}
      </div>
      {action}
    </div>
  )
}
