import { useMemo } from 'react'
import { Quote } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { Img } from '@/components/Img'
import { useDemoStore } from '@/store/demo-store'
import { QuoteBand } from '../components/QuoteBand'
import { Container, PageHero, SectionHeading } from '../components/Section'
import { useDocTitle } from '../components/hooks'

const CLIENT_WALLS = [
  { mediaId: 'ls-clients-mnc', label: 'MNCs & corporate companies' },
  { mediaId: 'ls-clients-industries', label: 'Industries & warehouses' },
  { mediaId: 'ls-clients-builders', label: 'Builders & hospitals' },
]

export default function ClientsPage() {
  useDocTitle('Clients')
  const clients = useDemoStore((s) => s.clients)
  const list = useMemo(() => clients.filter((c) => c.status === 'published').sort((a, b) => a.sortOrder - b.sortOrder), [clients])
  const quotes = list.filter((c) => c.quote)

  return (
    <>
      <PageHero
        eyebrow="Clients"
        title="Trusted by leading MNCs, industries and builders"
        description="From technology campuses and factories to hospitals and residential developments, companies across India rely on Lumens LED."
        mediaId="ls-project-infosys"
      />
      <Container className="py-14 lg:py-20">
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-3 lg:grid-cols-4">
          {list.map((c, i) => (
            <Reveal as="li" key={c.id} delay={(i % 4) * 50} className="group flex aspect-[3/2] flex-col items-center justify-center bg-card p-4 text-center transition hover:bg-band">
              <span className="flex items-center gap-2 text-ink/55 transition group-hover:text-ink">
                <span className="flex size-8 items-center justify-center rounded-lg border-2 border-current text-[13px] font-bold">{c.logoText.charAt(0)}</span>
                <span className="text-[17px] leading-tight font-semibold tracking-tight sm:text-lg">{c.logoText}</span>
              </span>
              <span className="mt-2 text-[12px] text-muted-foreground">{c.sector}</span>
            </Reveal>
          ))}
        </ul>
      </Container>

      <section className="bg-band py-16 sm:py-24">
        <Container>
          <SectionHeading eyebrow="Our customers" title="MNCs, industries, builders and hospitals" />
          <div className="grid gap-5 lg:grid-cols-3">
            {CLIENT_WALLS.map((w, i) => (
              <Reveal as="figure" key={w.mediaId} delay={i * 70} className="overflow-hidden rounded-2xl border bg-white">
                <Img mediaId={w.mediaId} width={1200} className="aspect-[16/10] bg-none bg-white" imgClassName="object-contain p-3" />
                <figcaption className="border-t px-5 py-3 text-[14px] font-medium text-ink">{w.label}</figcaption>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {quotes.length > 0 && (
        <section className="bg-band py-16 sm:py-24">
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
