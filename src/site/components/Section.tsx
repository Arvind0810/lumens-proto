import type { ReactNode } from 'react'
import { Img } from '@/components/Img'
import { Reveal } from '@/components/Reveal'
import { cn } from '@/lib/utils'

export function Container({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8', className)}>{children}</div>
}

export function Eyebrow({ children, tone = 'light' }: { children: ReactNode; tone?: 'light' | 'dark' }) {
  return (
    <p className={cn('inline-flex items-center gap-2 text-[12px] font-medium tracking-[0.14em] uppercase', tone === 'dark' ? 'text-primary' : 'text-amber-strong')}>
      <span className="h-px w-6 bg-current opacity-70" />
      {children}
    </p>
  )
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  tone = 'light',
  className,
}: {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  tone?: 'light' | 'dark'
  className?: string
}) {
  return (
    <Reveal className={cn('mb-10 flex flex-col gap-5 md:flex-row md:items-end md:justify-between', className)}>
      <div className="max-w-2xl">
        {eyebrow && <Eyebrow tone={tone}>{eyebrow}</Eyebrow>}
        <h2 className={cn('mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl', tone === 'dark' ? 'text-paper' : 'text-ink')}>{title}</h2>
        {description && <p className={cn('mt-3 text-[15.5px] leading-relaxed text-pretty', tone === 'dark' ? 'text-paper/65' : 'text-muted-foreground')}>{description}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </Reveal>
  )
}

/** Dark page hero used on inner pages. */
export function PageHero({ eyebrow, title, description, mediaId, children }: { eyebrow: string; title: ReactNode; description?: ReactNode; mediaId?: string; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-ink pt-32 pb-16 text-paper sm:pt-36 sm:pb-20">
      {mediaId && <HeroImage mediaId={mediaId} />}
      <div className="absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 glow-amber opacity-60" />
      <Container className="relative">
        <Reveal>
          <Eyebrow tone="dark">{eyebrow}</Eyebrow>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1>
          {description && <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-paper/70">{description}</p>}
          {children}
        </Reveal>
      </Container>
    </section>
  )
}

function HeroImage({ mediaId }: { mediaId: string }) {
  return (
    <>
      <Img mediaId={mediaId} width={1800} className="absolute inset-0 opacity-35" eager />
      <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-ink/70 to-ink" />
    </>
  )
}
