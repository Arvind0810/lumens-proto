import { useMemo, useRef } from 'react'
import { Link } from 'react-router'
import {
  ArrowRight,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Factory,
  Leaf,
  Quote,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { Img } from '@/components/Img'
import { Reveal } from '@/components/Reveal'
import { SampleBadge } from '@/components/SampleBadge'
import { Button } from '@/components/ui/button'
import { fmtNumber } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { BlogCard } from '../components/BlogCard'
import { ProductCard } from '../components/ProductCard'
import { ProjectCard } from '../components/ProjectCard'
import { QuoteBand } from '../components/QuoteBand'
import { Container, SectionHeading } from '../components/Section'
import { useCategoryMaps, useDocTitle, usePublishedBlogs, usePublishedProducts } from '../components/hooks'

const LATEST_POSTS = 3
/** Aligns the carousel's first card with the page container while letting cards bleed to the right edge. */
const CAROUSEL_INSET = 'max(1rem, calc((100vw - 80rem) / 2 + 2rem))'

function Hero() {
  const stats = useDemoStore((s) => s.settings.stats)
  const figures = [
    { value: `${stats.years}+`, label: 'Years of manufacturing' },
    { value: `${fmtNumber(stats.dailyOutput)}+`, label: 'Luminaires made every day' },
    { value: `${stats.plants}`, label: 'Manufacturing plants' },
    { value: `${fmtNumber(stats.workforce)}+`, label: 'Workforce' },
  ]
  return (
    <section className="relative isolate overflow-hidden bg-ink text-paper">
      <Img mediaId="ls-cat-indoor" width={2000} className="absolute inset-0 -z-10 opacity-55" eager />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink via-ink/80 to-ink/20" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-transparent to-ink/40" />
      <div className="pointer-events-none absolute top-24 -left-40 -z-10 size-[620px] glow-amber opacity-70" />
      <div className="absolute inset-0 -z-10 bg-grid opacity-30 [mask-image:linear-gradient(to_right,black,transparent_60%)]" />

      <Container className="pt-36 pb-16 sm:pt-44 lg:pt-48 lg:pb-24">
        <div className="max-w-3xl">
          <Reveal>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[12.5px] font-medium text-primary backdrop-blur">
              <Sparkles className="size-3.5" /> BIS-certified · Made in India since 1982
            </span>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="mt-6 text-[44px] leading-[1.02] font-semibold tracking-[-0.03em] text-balance sm:text-6xl lg:text-7xl">
              Lighting that <span className="text-primary text-glow">works</span> as hard as you do.
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-6 max-w-xl text-[17px] leading-relaxed text-paper/70">
              Indoor, outdoor, industrial, facade and clean-room LED luminaires from the Lumens Group, made in our own plants in Bangalore, Daman and Vapi
              for India’s leading companies.
            </p>
          </Reveal>
          <Reveal delay={240} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="h-12 px-7 text-[15px]">
              <Link to="/products">
                Explore products <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 border-white/20 bg-white/5 px-7 text-[15px] text-paper backdrop-blur hover:bg-white/10 hover:text-paper">
              <Link to="/contact">Get a quote</Link>
            </Button>
          </Reveal>
        </div>

        <Reveal delay={320} as="dl" className="mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 backdrop-blur-md lg:mt-24 lg:grid-cols-4">
          {figures.map((f) => (
            <div key={f.label} className="bg-ink/70 px-5 py-6 sm:px-7">
              <dd className="font-mono text-3xl font-semibold tracking-tight text-primary tabular-nums sm:text-4xl">{f.value}</dd>
              <dt className="mt-1 text-[13px] text-paper/60">{f.label}</dt>
            </div>
          ))}
        </Reveal>
      </Container>
    </section>
  )
}

function Categories() {
  const { parents, childrenOf } = useCategoryMaps()
  const products = usePublishedProducts()
  const { topOf } = useCategoryMaps()
  const countFor = (id: string) => products.filter((p) => topOf(p.categoryId)?.id === id).length

  return (
    <section className="py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Product range"
          title="A luminaire for every space you run"
          description="Five product families, all designed and manufactured in-house and BIS certified."
          action={
            <Button asChild variant="outline">
              <Link to="/products">
                View all products <ArrowRight />
              </Link>
            </Button>
          }
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {parents.map((c, i) => (
            <Reveal key={c.id} delay={i * 60}>
              <Link
                to={`/products?category=${c.slug}`}
                className="group relative block overflow-hidden rounded-2xl bg-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                <Img mediaId={c.imageId} width={800} className="aspect-[16/10] opacity-80" imgClassName="transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 text-white">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">{c.name}</h3>
                    <p className="mt-0.5 text-[13px] text-white/70">
                      {childrenOf(c.id).length} ranges · {countFor(c.id)} products
                    </p>
                  </div>
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-ink transition group-hover:translate-x-0.5">
                    <ArrowRight className="size-4" />
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

function FeaturedCarousel() {
  const products = usePublishedProducts()
  const { byId } = useCategoryMaps()
  const featured = useMemo(() => products.filter((p) => p.featured), [products])
  const track = useRef<HTMLDivElement>(null)

  const scroll = (dir: 1 | -1) => {
    const el = track.current
    if (!el) return
    const card = el.querySelector<HTMLElement>('[data-card]')
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 320) + 20), behavior: 'smooth' })
  }

  if (!featured.length) return null

  return (
    <section className="relative overflow-hidden bg-band py-20 sm:py-28">
      <div className="pointer-events-none absolute -top-40 right-0 size-[520px] glow-amber opacity-40" />
      <Container className="relative">
        <SectionHeading
          eyebrow="Featured products"
          title="Specified by engineers, chosen by facility heads"
          description="Popular luminaires from across the range, from high bays to clean-room fittings."
          action={
            <div className="flex gap-2">
              <Button variant="outline" size="icon" onClick={() => scroll(-1)} aria-label="Previous products">
                <ChevronLeft />
              </Button>
              <Button variant="outline" size="icon" onClick={() => scroll(1)} aria-label="Next products">
                <ChevronRight />
              </Button>
            </div>
          }
        />
      </Container>
      <div
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-4"
        style={{ paddingInline: CAROUSEL_INSET, scrollPaddingInline: CAROUSEL_INSET }}
        aria-label="Featured products"
        role="region"
        tabIndex={0}
      >
        {featured.map((p) => (
          <div key={p.id} data-card className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[calc((min(100vw,80rem)_-_7.75rem)_/_4)]">
            <ProductCard product={p} categoryName={byId.get(p.categoryId)?.name} className="h-full" />
          </div>
        ))}
      </div>
    </section>
  )
}

const WHY = [
  { icon: Factory, title: '6 plants, 3,50,000 sq ft', body: 'In-house sheet metal, extrusion, SMD assembly and powder coating across Bangalore, Daman and Vapi.' },
  { icon: BadgeCheck, title: 'BIS & ISO certified', body: 'All products are BIS certified, and quality is checked at every stage from raw material to dispatch.' },
  { icon: Leaf, title: 'Imported machinery', body: 'Machines from Japan, Italy, the USA and Germany, including Amada, Juki and Topaz lines.' },
  { icon: ShieldCheck, title: 'Pan-India service', body: 'A skilled service team of more than 50 people, and over 25 years of design experience.' },
]

function WhyLumens() {
  return (
    <section className="relative overflow-hidden bg-ink py-20 text-paper sm:py-28">
      <div className="absolute inset-0 bg-grid opacity-40 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
      <div className="pointer-events-none absolute -bottom-48 left-1/2 h-[480px] w-[820px] -translate-x-1/2 glow-amber opacity-50" />
      <Container className="relative">
        <SectionHeading tone="dark" eyebrow="Why Lumens" title="45 years of making light, in our own plants" description="Lumens LED is part of the Lumens Group, which has manufactured lighting for leading brands as an OEM since 1982." />
        <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map((w, i) => (
            <Reveal key={w.title} delay={i * 80} className="group bg-ink p-7 transition hover:bg-white/[0.03]">
              <div className="relative inline-flex">
                <div className="absolute inset-0 rounded-xl bg-primary/40 opacity-0 blur-lg transition group-hover:opacity-100" />
                <span className="relative flex size-11 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                  <w.icon className="size-5" />
                </span>
              </div>
              <h3 className="mt-6 text-lg font-semibold tracking-tight">{w.title}</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-paper/60">{w.body}</p>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

function FeaturedProjects() {
  const projects = useDemoStore((s) => s.projects)
  const featured = useMemo(
    () => projects.filter((p) => p.status === 'published' && p.featured).sort((a, b) => a.sortOrder - b.sortOrder).slice(0, 3),
    [projects],
  )
  if (!featured.length) return null
  const [first, ...rest] = featured
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Featured projects"
          title="Our work"
          action={
            <Button asChild variant="outline">
              <Link to="/projects">
                All case studies <ArrowRight />
              </Link>
            </Button>
          }
        />
        <div className="grid gap-4 lg:grid-cols-2">
          <Reveal className="lg:row-span-2">
            <ProjectCard project={first} large className="h-full" />
          </Reveal>
          {rest.map((p, i) => (
            <Reveal key={p.id} delay={(i + 1) * 80}>
              <ProjectCard project={p} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

function ClientStrip() {
  const clients = useDemoStore((s) => s.clients)
  const list = useMemo(() => clients.filter((c) => c.status === 'published').sort((a, b) => a.sortOrder - b.sortOrder), [clients])
  // Duplicate the list so the marquee loops seamlessly.
  const loop = [...list, ...list]
  return (
    <section className="border-y bg-card py-10" aria-label="Clients">
      <Container>
        <p className="text-center text-[12.5px] font-medium tracking-[0.14em] text-muted-foreground uppercase">Trusted by leading MNCs, industries and builders</p>
      </Container>
      <div className="relative mt-7 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
        <ul className="flex w-max animate-[marquee_48s_linear_infinite] gap-12 hover:[animation-play-state:paused] motion-reduce:animate-none">
          {loop.map((c, i) => (
            <li key={`${c.id}-${i}`} aria-hidden={i >= list.length} className="flex shrink-0 items-center gap-2 text-ink/45 transition hover:text-ink">
              <span className="flex size-7 items-center justify-center rounded-md border border-current text-[11px] font-bold">{c.logoText.charAt(0)}</span>
              <span className="text-[17px] font-semibold tracking-tight whitespace-nowrap">{c.logoText}</span>
            </li>
          ))}
        </ul>
      </div>
      <style>{`@keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }`}</style>
    </section>
  )
}

function Testimonials() {
  const testimonials = useDemoStore((s) => s.testimonials)
  return (
    <section className="py-20 sm:py-28">
      <Container>
        <SectionHeading eyebrow="What clients say" title="Built to the drawing, delivered on time" description={<span className="inline-flex flex-wrap items-center gap-2">Illustrative quotes for the demo. <SampleBadge /></span>} />
        <div className="grid gap-5 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.id} delay={i * 80} as="figure" className="flex flex-col rounded-2xl border bg-card p-7">
              <Quote className="size-7 text-primary" aria-hidden />
              <blockquote className="mt-4 flex-1 text-[16px] leading-relaxed text-ink/85">“{t.quote}”</blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t pt-5">
                <span className="flex size-10 items-center justify-center rounded-full bg-ink font-semibold text-primary">{t.name.charAt(0)}</span>
                <span>
                  <span className="block text-[14px] font-semibold text-ink">{t.name}</span>
                  <span className="block text-[13px] text-muted-foreground">
                    {t.role}, {t.company}
                  </span>
                </span>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

function LatestInsights() {
  const posts = usePublishedBlogs().slice(0, LATEST_POSTS)
  if (!posts.length) return null
  return (
    <section className="bg-band py-20 sm:py-28">
      <Container>
        <SectionHeading
          eyebrow="Latest insights"
          title="Field notes from our lighting engineers"
          action={
            <Button asChild variant="outline">
              <Link to="/blogs">
                All articles <ArrowRight />
              </Link>
            </Button>
          }
        />
        <div className="grid gap-8 md:grid-cols-3">
          {posts.map((p, i) => (
            <Reveal key={p.id} delay={i * 80}>
              <BlogCard post={p} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  )
}

export default function HomePage() {
  useDocTitle('')
  return (
    <>
      <Hero />
      <Categories />
      <FeaturedCarousel />
      <WhyLumens />
      <FeaturedProjects />
      <ClientStrip />
      <Testimonials />
      <LatestInsights />
      <QuoteBand />
    </>
  )
}
