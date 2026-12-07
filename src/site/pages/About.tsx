import { useMemo } from 'react'
import { Award, BadgeCheck, Handshake, Leaf, Lightbulb, Ruler } from 'lucide-react'
import { Img } from '@/components/Img'
import { Reveal } from '@/components/Reveal'
import { SampleBadge } from '@/components/SampleBadge'
import { useDemoStore } from '@/store/demo-store'
import { QuoteBand } from '../components/QuoteBand'
import { Container, Eyebrow, PageHero, SectionHeading } from '../components/Section'
import { useDocTitle } from '../components/hooks'

const TIMELINE = [
  { year: '2008', title: 'Founded in Pune', body: 'Started as a CFL-to-LED retrofit contractor serving auto component plants in Chakan.' },
  { year: '2012', title: 'First in-house luminaire', body: 'Launched our first LED high bay, designed for 45 °C shop-floor ceilings.' },
  { year: '2016', title: 'BIS registration', body: 'Our full range registered under IS 10322, one of the first mid-size makers to do so.' },
  { year: '2019', title: 'Chakan plant opens', body: '85,000 sq ft facility with SMT lines, die-casting and 100% burn-in.' },
  { year: '2021', title: 'NABL-accredited lab', body: 'Photometry and R&D lab accredited for goniophotometry and electrical testing.' },
  { year: '2024', title: 'Smart city programmes', body: '4,800 CCMS-connected street lights commissioned in a single municipal contract.' },
  { year: '2026', title: '2,400+ projects', body: 'Present in 140 cities, with a growing export business in the Middle East and Africa.' },
]

const VALUES = [
  { icon: Ruler, title: 'Measure first', body: 'We quote against lux plans, not catalogue wattages.' },
  { icon: Lightbulb, title: 'Engineer for the site', body: 'Voltage swings, dust and heat are design inputs, not excuses.' },
  { icon: Handshake, title: 'Own the outcome', body: 'One team from survey to commissioning and warranty.' },
  { icon: Leaf, title: 'Waste less', body: 'Efficient products made in a plant that runs 40% on solar.' },
]

export default function AboutPage() {
  useDocTitle('About')
  const certs = useDemoStore((s) => s.certifications)
  const stats = useDemoStore((s) => s.settings.stats)
  const list = useMemo(() => certs.filter((c) => c.status === 'published').sort((a, b) => a.sortOrder - b.sortOrder), [certs])

  return (
    <>
      <PageHero eyebrow="About Lumen" title="Eighteen years of making light do useful work" mediaId="m-lab-engineer" description="We’re an Indian lighting manufacturer that thinks like an engineering consultancy. Every product and project starts with a measurement." />

      <Container className="py-16 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>Our story</Eyebrow>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-ink sm:text-4xl">From retrofit contractor to luminaire maker</h2>
            <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-ink/75">
              <p>
                Lumen began in 2008 replacing failing fittings in Pune’s auto plants. We kept seeing the same problem: imported luminaires that looked good on a
                datasheet and failed after one monsoon.
              </p>
              <p>
                So we started building our own. Today we design optics and drivers in our NABL-accredited lab, manufacture in Chakan, and support
                installations in {stats.cities} cities, with the same engineers who survey your site also signing off the lux report.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100} className="relative">
            <div className="pointer-events-none absolute -inset-6 glow-amber opacity-60" />
            <Img mediaId="m-soldering" width={1200} className="relative aspect-[4/3] rounded-2xl" />
            <div className="absolute -bottom-6 left-6 rounded-2xl border bg-card px-5 py-4 shadow-xl">
              <p className="font-mono text-3xl font-semibold text-ink">{stats.years}+</p>
              <p className="text-[13px] text-muted-foreground">years in Indian lighting</p>
            </div>
          </Reveal>
        </div>
      </Container>

      <section className="relative overflow-hidden bg-ink py-20 text-paper sm:py-24">
        <div className="pointer-events-none absolute top-0 left-1/2 h-80 w-[720px] -translate-x-1/2 glow-amber opacity-40" />
        <Container className="relative">
          <SectionHeading tone="dark" eyebrow="Milestones" title="How we got here" />
          <ol className="relative space-y-8 border-l border-white/15 pl-8 lg:grid lg:grid-cols-7 lg:gap-4 lg:space-y-0 lg:border-t lg:border-l-0 lg:pt-10 lg:pl-0">
            {TIMELINE.map((t, i) => (
              <Reveal as="li" key={t.year} delay={i * 60} className="relative">
                <span className="absolute top-1.5 -left-[37px] size-3 rounded-full bg-primary shadow-[0_0_14px] shadow-primary lg:-top-[46px] lg:left-0" />
                <p className="font-mono text-xl font-semibold text-primary">{t.year}</p>
                <h3 className="mt-1 font-semibold">{t.title}</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-paper/60">{t.body}</p>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      <Container className="py-16 lg:py-24">
        <SectionHeading
          eyebrow="Certifications & awards"
          title="Independently verified"
          description={
            <span className="inline-flex flex-wrap items-center gap-2">
              Registration and certificate numbers below are placeholders. <SampleBadge />
            </span>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((c, i) => (
            <Reveal key={c.id} delay={(i % 3) * 60} className="group relative overflow-hidden rounded-2xl border bg-card p-6 transition hover:border-primary/50">
              <div className="pointer-events-none absolute -top-16 -right-16 size-40 glow-amber opacity-0 transition group-hover:opacity-70" />
              <div className="relative flex items-start justify-between gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-ink text-primary">
                  {c.kind === 'Award' ? <Award className="size-5" /> : <BadgeCheck className="size-5" />}
                </span>
                <span className="font-mono text-[13px] text-muted-foreground">{c.year}</span>
              </div>
              <h3 className="relative mt-5 font-semibold text-ink">{c.name}</h3>
              <p className="relative text-[13px] text-amber-strong">{c.issuer.replace(' (sample)', '')}</p>
              <p className="relative mt-2 text-[14px] text-muted-foreground">{c.description}</p>
              <p className="relative mt-4 flex items-center gap-2 border-t pt-3 font-mono text-[12px] text-ink/70">
                {c.number.replace(' (sample)', '')}
                {c.number.includes('sample') && <SampleBadge />}
              </p>
            </Reveal>
          ))}
        </div>
      </Container>

      <section className="bg-[#F3EEE6] py-16 sm:py-24">
        <Container>
          <SectionHeading eyebrow="What we value" title="How we work" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v, i) => (
              <Reveal key={v.title} delay={i * 60} className="rounded-2xl border bg-card p-6">
                <v.icon className="size-6 text-amber-strong" />
                <h3 className="mt-4 font-semibold text-ink">{v.title}</h3>
                <p className="mt-1 text-[14px] text-muted-foreground">{v.body}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
      <QuoteBand />
    </>
  )
}
