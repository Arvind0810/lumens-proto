import { cn } from '@/lib/utils'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden>
      <rect width="32" height="32" rx="8" fill="#1A1410" />
      <circle cx="16" cy="14" r="6" fill="#F5A623" />
      <circle cx="16" cy="14" r="9.5" fill="#F5A623" opacity=".18" />
      <rect x="12" y="21.5" width="8" height="2.2" rx="1.1" fill="#F5A623" opacity=".8" />
      <rect x="13.5" y="25" width="5" height="2" rx="1" fill="#F5A623" opacity=".55" />
    </svg>
  )
}

export function Logo({ className, tone = 'dark', name = 'Lumen' }: { className?: string; tone?: 'dark' | 'light'; name?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark />
      <span className={cn('text-lg leading-none font-semibold tracking-tight', tone === 'light' ? 'text-paper' : 'text-ink')}>
        {name}
        <span className="text-primary"> LED</span>
      </span>
    </span>
  )
}
