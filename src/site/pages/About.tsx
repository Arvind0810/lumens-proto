import { useMemo } from 'react'
import { Award, BadgeCheck, Eye, Target } from 'lucide-react'
import { Img } from '@/components/Img'
import { Reveal } from '@/components/Reveal'
import { SampleBadge } from '@/components/SampleBadge'
import { useDemoStore } from '@/store/demo-store'
import { fmtNumber } from '@/lib/utils'
import { QuoteBand } from '../components/QuoteBand'
import { Container, Eyebrow, PageHero, SectionHeading } from '../components/Section'
import { useDocTitle } from '../components/hooks'

/** History from lumensled.co.in/about.php */
const TIMELINE = [
  { year: '1982', title: 'First plant in Mumbai', body: 'Mr K. C. Shetty sets up M/s Lumens India, a lighting fixtures unit in Goregaon, Mumbai.' },
  { year: '1983–97', title: 'K C Fixtures, Daman', body: 'Manufacturing facility built at Daman.' },
  { year: '1998', title: 'Modular furniture', body: 'Starts manufacturing modular office furniture for Wipro Ltd.' },
  { year: '2006', title: 'Lumens Aircon, Bangalore', body: 'Manufacturing facility set up at Hoskote, Bangalore.' },
  { year: '2007', title: 'Lumens Industries', body: 'Dedicated lighting fixtures plant opens at Daman.' },
  { year: '2012', title: 'Siemens partnership', body: 'Licensed partner for SIEPAN 8PU electrical control panels in Karnataka and Andhra Pradesh.' },
  { year: '2013', title: 'Move to LED', body: 'Transformation from conventional lighting to LED, with an advanced facility.' },
  { year: '2014', title: 'LUMENS LED brand', body: 'Our own brand, LUMENS LED, is launched.' },
  { year: '2016', title: 'Lumtech', body: 'Corrugated carton plant set up at Hoskote, Bangalore.' },
  { year: '2017', title: 'Cable trays', body: 'Starts manufacturing all types of cable trays and raceways.' },
]

const VALUES = ['Eager to win', 'Quality', 'Constructive self-criticism, self-improvement and personal excellence', 'Team up to excel', 'Excellent customer service', 'Proactive', 'Integrity and honesty']

const MANAGEMENT = [
  { name: 'Mr K. C. Shetty', role: 'Founder, Chairman and Managing Director', mediaId: 'ls-kc-shetty' },
  { name: 'Mr Bagjun Shetty', role: 'Co-founder and Managing Director', mediaId: 'ls-team-bagjun' },
  { name: 'Mr Karthik Shetty', role: 'Co-founder and Managing Director', mediaId: 'ls-team-karthik' },
]

export default function AboutPage() {
  useDocTitle('About')
  const certs = useDemoStore((s) => s.certifications)
  const stats = useDemoStore((s) => s.settings.stats)
  const list = useMemo(() => certs.filter((c) => c.status === 'published').sort((a, b) => a.sortOrder - b.sortOrder), [certs])

  return (
    <>
      <PageHero
        eyebrow="About Lumens"
        title={`${stats.years} years of manufacturing light`}
        mediaId="ls-factory-floor"
        description="Lumens LED is part of the Lumens Group, which has manufactured lighting luminaires for big brands as an OEM in India since 1982."
      />

      <Container className="py-16 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Reveal>
            <Eyebrow>Lumens Group of Companies</Eyebrow>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance text-ink sm:text-4xl">From OEM manufacturer to our own brand</h2>
            <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-ink/75">
              <p>
                We have our own brand in the market, LUMENS LED, and a record of completing projects for top MNCs and Indian companies such as BYJU’S, Bosch,
                American Express, Schunk, Flipkart, Amul Macho, Aditya Birla Group, Cognizant, Daicel and Infosys, and builders like Bagmane, Sobha, Prestige
                and Mahaveer.
              </p>
              <p>
                Our in-house team of over {fmtNumber(stats.workforce)} people works across {stats.plants} plants in Bangalore, Daman and Vapi, with 3,50,000 sq ft of
                production space and imported machinery from Japan, Italy, the USA, Germany and China. A design and production team with more than 25 years of
                experience, and a service team of over 50, support customers across India.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100} className="relative">
            <div className="pointer-events-none absolute -inset-6 glow-amber opacity-60" />
            <Img mediaId="ls-plant-1" width={1200} className="relative aspect-[4/3] rounded-2xl" />
            <div className="absolute -bottom-6 left-6 rounded-2xl border bg-card px-5 py-4 shadow-xl">
              <p className="font-mono text-3xl font-semibold text-ink">{fmtNumber(stats.dailyOutput)}+</p>
              <p className="text-[13px] text-muted-foreground">luminaires manufactured per day</p>
            </div>
          </Reveal>
        </div>
      </Container>

      <section className="relative overflow-hidden bg-ink py-20 text-paper sm:py-24">
        <div className="pointer-events-none absolute top-0 left-1/2 h-80 w-[720px] -translate-x-1/2 glow-amber opacity-40" />
        <Container className="relative">
          <SectionHeading tone="dark" eyebrow="Our history" title="How we got here" />
          <ol className="relative grid gap-x-6 gap-y-8 border-l border-white/15 pl-8 sm:grid-cols-2 lg:grid-cols-5 lg:border-l-0 lg:pl-0">
            {TIMELINE.map((t, i) => (
              <Reveal as="li" key={t.year} delay={(i % 5) * 60} className="relative lg:border-t lg:border-white/15 lg:pt-6">
                <span className="absolute top-1.5 -left-[37px] size-3 rounded-full bg-primary shadow-[0_0_14px] shadow-primary sm:hidden lg:block lg:-top-1.5 lg:left-0" />
                <p className="font-mono text-xl font-semibold text-primary">{t.year}</p>
                <h3 className="mt-1 font-semibold">{t.title}</h3>
                <p className="mt-1 text-[13.5px] leading-relaxed text-paper/60">{t.body}</p>
              </Reveal>
            ))}
          </ol>
        </Container>
      </section>

      <Container className="py-16 lg:py-24">
        <div className="grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <Reveal className="relative mx-auto w-full max-w-sm">
            <div className="pointer-events-none absolute -inset-6 glow-amber opacity-50" />
            <Img mediaId="ls-kc-shetty" width={600} className="relative aspect-[4/5] rounded-2xl" />
          </Reveal>
          <Reveal delay={80}>
            <Eyebrow>Chairman’s desk</Eyebrow>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Mr K. C. Shetty</h2>
            <p className="text-[14px] text-amber-strong">Chairman and Managing Director, Lumens Group of Companies</p>
            <div className="mt-5 space-y-4 text-[16px] leading-relaxed text-ink/75">
              <p>
                After schooling in Udupi and Kushalnagar and an OMP from S.P. Jain, Mr Shetty joined Bajaj Electricals in Mumbai in 1972 as a Quality Control
                Engineer. In ten years there he worked across departments and gained deep knowledge of lighting fixture manufacturing.
              </p>
              <p>
                In 1982 he acquired industrial land and set up his first lighting fixtures unit in Goregaon, Mumbai: M/s Lumens India. Year on year he added new
                product ranges and expanded manufacturing to Mumbai, Daman and Bangalore. He is President of the Indian Bunts Chamber of Commerce & Industries.
              </p>
            </div>
          </Reveal>
        </div>

        <div className="mt-20">
          <SectionHeading eyebrow="Our management" title="Leadership" />
          <div className="grid gap-5 sm:grid-cols-3">
            {MANAGEMENT.map((m, i) => (
              <Reveal key={m.name} delay={i * 60} className="overflow-hidden rounded-2xl border bg-card">
                <Img mediaId={m.mediaId} width={500} className="aspect-[4/4] bg-none bg-band" imgClassName="object-contain object-bottom" />
                <div className="p-5">
                  <h3 className="font-semibold text-ink">{m.name}</h3>
                  <p className="text-[13.5px] text-muted-foreground">{m.role}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </Container>

      <section className="bg-band py-16 sm:py-24">
        <Container>
          <div className="grid gap-5 lg:grid-cols-2">
            <Reveal className="rounded-2xl border bg-card p-7">
              <Eye className="size-6 text-amber-strong" />
              <h3 className="mt-4 text-xl font-semibold text-ink">Vision</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/75">
                To grow sustainably and be a global manufacturing organisation with innovation, quality management and technically advanced engineered products at
                its epicentre, while being environment friendly and providing products that enhance the lifestyle of our customers.
              </p>
            </Reveal>
            <Reveal delay={60} className="rounded-2xl border bg-card p-7">
              <Target className="size-6 text-amber-strong" />
              <h3 className="mt-4 text-xl font-semibold text-ink">Mission</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/75">
                To achieve our vision through business ethics, global reach, quality management and technological expertise, building long-term profitable
                relations with our customers, associates and employees.
              </p>
            </Reveal>
          </div>
          <div className="mt-12">
            <SectionHeading eyebrow="Values" title="What we stand for" />
            <ul className="flex flex-wrap gap-3">
              {VALUES.map((v, i) => (
                <Reveal as="li" key={v} delay={i * 40} className="rounded-full border bg-card px-4 py-2 text-[14.5px] font-medium text-ink">
                  {v}
                </Reveal>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      <Container className="py-16 lg:py-24">
        <SectionHeading
          eyebrow="Quality, certifications & awards"
          title="Quality checked at every stage"
          description={
            <span className="inline-flex flex-wrap items-center gap-2">
              We are committed to continuous improvement, with testing at each stage from raw material procurement to dispatch. Certificate numbers below are
              placeholders. <SampleBadge />
            </span>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((c, i) => (
            <Reveal key={c.id} delay={(i % 4) * 60} className="group relative overflow-hidden rounded-2xl border bg-card p-6 transition hover:border-primary/50">
              <div className="pointer-events-none absolute -top-16 -right-16 size-40 glow-amber opacity-0 transition group-hover:opacity-70" />
              <div className="relative flex items-start justify-between gap-3">
                <span className="flex size-11 items-center justify-center rounded-xl bg-ink text-primary">
                  {c.kind === 'Award' ? <Award className="size-5" /> : <BadgeCheck className="size-5" />}
                </span>
                {c.year > 0 && <span className="font-mono text-[13px] text-muted-foreground">{c.year}</span>}
              </div>
              <h3 className="relative mt-5 font-semibold text-ink">{c.name}</h3>
              <p className="relative text-[13px] text-amber-strong">{c.issuer}</p>
              <p className="relative mt-2 text-[14px] text-muted-foreground">{c.description}</p>
              {c.number !== '—' && (
                <p className="relative mt-4 flex items-center gap-2 border-t pt-3 font-mono text-[12px] text-ink/70">
                  {c.number.replace(' (sample)', '')}
                  {c.number.includes('sample') && <SampleBadge />}
                </p>
              )}
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-10 overflow-hidden rounded-2xl border">
          <Img mediaId="ls-award" width={1400} className="aspect-[21/9]" />
        </Reveal>
      </Container>
      <QuoteBand />
    </>
  )
}
