import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('h-8 w-8', className)} aria-hidden>
      <rect width="32" height="32" rx="8" fill="currentColor" />
      <path d="M6 22c4-1 5-9 10-9s6 7 10 5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="16" cy="9" r="2.6" fill="#f2b45a" />
    </svg>
  )
}

export function Logo({ className, light }: { className?: string; light?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark className={light ? 'text-white/15' : 'text-primary'} />
      <span className={cn('text-[17px] font-bold tracking-tight', light ? 'text-white' : 'text-primary')}>地方シャトル</span>
    </span>
  )
}
