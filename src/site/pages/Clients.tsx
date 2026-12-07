import { useMemo } from 'react'
import { Quote } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { SampleBadge } from '@/components/SampleBadge'
import { useDemoStore } from '@/store/demo-store'
import { QuoteBand } from '../components/QuoteBand'
import { Container, PageHero, SectionHeading } from '../components/Section'
import { useDocTitle } from '../components/hooks'

export default function ClientsPage() {
  useDocTitle('Clients')
  const clients = useDemoStore((s) => s.clients)
  const list = useMemo(() => clients.filter((c) => c.status === 'published').sort((a, b) => a.sortOrder - b.sortOrder), [clients])
  const quotes = list.filter((c) => c.quote)

  return (
    <>
      <PageHero
        eyebrow="Clients"
        title="2,400+ projects, and most clients come back for the next site"
        description="Logistics parks, factories, banks, municipal bodies and retail chains rely on Lumen for lighting that keeps performing year after year."
        mediaId="m-meeting"
      />
      <Container className="py-14 lg:py-20">
        <div className="mb-8 flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-primary/50 bg-primary/5 px-4 py-3 text-[13.5px] text-muted-foreground">
          <SampleBadge />
          Client names and quotes below are sample content for the demo. Replace them with approved references before launch.
        </div>
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-3 lg:grid-cols-4">
          {list.map((c, i) => (
            <Reveal as="li" key={c.id} delay={(i % 4) * 50} className="group flex aspect-[3/2] flex-col items-center justify-center bg-card p-4 text-center transition hover:bg-[#FBF6EE]">
              <span className="flex items-center gap-2 text-ink/55 transition group-hover:text-ink">
                <span className="flex size-8 items-center justify-center rounded-lg border-2 border-current text-[13px] font-bold">{c.logoText.charAt(0)}</span>
                <span className="text-[17px] leading-tight font-semibold tracking-tight sm:text-lg">{c.logoText}</span>
              </span>
              <span className="mt-2 text-[12px] text-muted-foreground">{c.sector}</span>
            </Reveal>
          ))}
        </ul>
      </Container>

      {quotes.length > 0 && (
        <section className="bg-[#F3EEE6] py-16 sm:py-24">
          <Container>
            <SectionHeading eyebrow="In their words" title="What changes after the lights go on" />
            <div className="grid gap-5 md:grid-cols-2">
              {quotes.map((c, i) => (
                <Reveal as="figure" key={c.id} delay={i * 70} className="flex flex-col rounded-2xl border bg-card p-7">
                  <Quote className="size-7 text-primary" aria-hidden />
                  <blockquote className="mt-4 flex-1 text-[16.5px] leading-relaxed text-ink/85">“{c.quote}”</blockquote>
                  <figcaption className="mt-6 border-t pt-4 text-[14px]">
                    <span className="font-semibold text-ink">{c.quoteBy}</span>
                    <span className="text-muted-foreground">
                      {' '}
                      · {c.quoteRole}, {c.name}
                    </span>
                  </figcaption>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}
      <QuoteBand />
    </>
  )
}
