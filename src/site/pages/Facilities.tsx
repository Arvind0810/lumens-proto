import { useMemo } from 'react'
import { CheckCircle2, MapPin, Ruler } from 'lucide-react'
import { Img } from '@/components/Img'
import { Reveal } from '@/components/Reveal'
import { cn, fmtNumber } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { QuoteBand } from '../components/QuoteBand'
import { Container, Eyebrow, PageHero } from '../components/Section'
import { useDocTitle } from '../components/hooks'

const PROCESS = [
  { step: '01', title: 'Design', body: 'A design and production team with more than 25 years in the lighting industry.' },
  { step: '02', title: 'Make', body: 'Turret punching, extrusion, SMD assembly and 8-tank pre-treatment before powder coating.' },
  { step: '03', title: 'Test', body: 'Quality checks at every stage, from raw material procurement to dispatch.' },
  { step: '04', title: 'Support', body: 'A skilled service team of more than 50 people, catering pan-India.' },
]

export default function FacilitiesPage() {
  useDocTitle('Facilities')
  const facilities = useDemoStore((s) => s.facilities)
  const list = useMemo(() => facilities.filter((f) => f.status === 'published').sort((a, b) => a.sortOrder - b.sortOrder), [facilities])

  return (
    <>
      <PageHero
        eyebrow="Facilities"
        title="Six plants across India"
        description="State-of-the-art plants in Bangalore, Daman and Vapi, capable of processing all kinds of sheet metal components, with a team that combines innovation and technology."
        mediaId="ls-factory-floor"
      />

      <Container className="py-14 lg:py-20">
        <ol className="grid gap-px overflow-hidden rounded-2xl border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {PROCESS.map((p, i) => (
            <Reveal as="li" key={p.step} delay={i * 60} className="bg-card p-6">
              <span className="font-mono text-[13px] font-semibold text-amber-strong">{p.step}</span>
              <h2 className="mt-2 text-lg font-semibold text-ink">{p.title}</h2>
              <p className="mt-1 text-[14px] text-muted-foreground">{p.body}</p>
            </Reveal>
          ))}
        </ol>

        <div className="mt-20 space-y-24">
          {list.map((f, i) => (
            <section key={f.id} aria-labelledby={`fac-${f.id}`} className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <Reveal className={cn('grid grid-cols-2 gap-3', i % 2 === 1 && 'lg:order-2')}>
                <Img mediaId={f.imageIds[0]} width={1200} className="col-span-2 aspect-[16/10] rounded-2xl" />
                {f.imageIds.slice(1, 3).map((id) => (
                  <Img key={id} mediaId={id} width={600} className="aspect-[4/3] rounded-2xl" />
                ))}
              </Reveal>
              <Reveal delay={80}>
                <Eyebrow>{`Plant ${i + 1}`}</Eyebrow>
                <h2 id={`fac-${f.id}`} className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
                  {f.name}
                </h2>
                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-4 text-amber-strong" /> {f.location}
                  </span>
                  {f.areaSqft > 0 && (
                    <span className="flex items-center gap-1.5">
                      <Ruler className="size-4 text-amber-strong" /> <span className="font-mono">{fmtNumber(f.areaSqft)}</span> sq ft
                    </span>
                  )}
                </div>
                <p className="mt-5 text-[16px] leading-relaxed text-ink/75">{f.summary}</p>
                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {f.capabilities.map((c) => (
                    <li key={c} className="flex gap-2.5 rounded-xl border bg-card p-3 text-[14px] text-ink/85">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-amber-strong" />
                      {c}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </section>
          ))}
        </div>
      </Container>
      <QuoteBand />
    </>
  )
}
