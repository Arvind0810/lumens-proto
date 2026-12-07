import { cn } from '@/lib/utils'

/** Brand artwork: yellow sunburst, red "LUMENS (INDIA)" wordmark, transparent background. */
export const LOGO_SRC = '/brand/lumens-logo.png'

/** Transparent brand mark, always shown in its original colours. */
export function LogoMark({ className, alt = '' }: { className?: string; alt?: string }) {
  return (
    <span className={cn('inline-flex size-10 shrink-0 items-center justify-center', className)}>
      <img src={LOGO_SRC} alt={alt} width={100} height={100} decoding="async" className="size-full object-contain" />
    </span>
  )
}

/** `tone` sets the colour of the "Lumens" text beside the mark: 'light' for dark backgrounds. */
export function Logo({ className, tone = 'dark', name = 'Lumens' }: { className?: string; tone?: 'dark' | 'light'; name?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <LogoMark className="size-12" />
      <span className={cn('text-lg leading-none font-semibold tracking-tight', tone === 'light' ? 'text-paper' : 'text-ink')}>
        {name}
        <span className="text-primary"> LED</span>
      </span>
    </span>
  )
}
