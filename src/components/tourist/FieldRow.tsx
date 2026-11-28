import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** 入力欄の行（左に色付きラベル、右に値）。出発地・目的地・日付などに共通で使う */
export function FieldRow({
  icon,
  label,
  children,
  onClick,
  className,
  invalid,
}: {
  icon: ReactNode
  label: string
  children: ReactNode
  onClick?: () => void
  className?: string
  invalid?: boolean
}) {
  const Comp = onClick ? 'button' : 'label'
  return (
    <Comp
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-3 rounded-md border bg-card px-3 py-3 text-left',
        onClick && 'hover:border-primary',
        invalid && 'border-destructive',
        className,
      )}
    >
      <span className="flex w-[5.5rem] shrink-0 items-center gap-1.5 text-xs font-bold text-primary [&_svg]:h-4 [&_svg]:w-4">
        {icon}
        {label}
      </span>
      <span className="min-w-0 flex-1 truncate text-base">{children}</span>
    </Comp>
  )
}
