import { cn, initials } from '@/lib/utils'

export function UserAvatar({ name, color, className }: { name: string; color?: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn('inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold text-white', className)}
      style={{ background: color ?? '#8a7f75' }}
    >
      {initials(name)}
    </span>
  )
}
