import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, Building, CalendarDays, MapPin } from 'lucide-react'
import { Img } from '@/components/Img'
import { Reveal } from '@/components/Reveal'
import { cn } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ProductCard } from '../components/ProductCard'
import { QuoteBand } from '../components/QuoteBand'
import { Container, Eyebrow } from '../components/Section'
import { useCategoryMaps, useDocTitle } from '../components/hooks'
import NotFoundPage from './NotFound'

export default function ProjectDetailPage() {
  const { slug } = useParams()
  const projects = useDemoStore((s) => s.projects)
  const products = useDemoStore((s) => s.products)
  const { byId } = useCategoryMaps()
  const project = projects.find((p) => p.slug === slug && p.status === 'published')
  useDocTitle(project?.title ?? 'Project not found')
  const [active, setActive] = useState(0)

  if (!project) return <NotFoundPage what="project" />
  const used = project.productIds.map((id) => products.find((p) => p.id === id)).filter((p) => p && p.status === 'published')
  const hero = project.imageIds[Math.min(active, project.imageIds.length - 1)]

  return (
    <>
      <section className="relative overflow-hidden bg-ink pt-28 pb-14 text-paper sm:pt-36">
        <Img mediaId={project.imageIds[0]} width={1800} className="absolute inset-0 opacity-30" eager />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/70 to-ink" />
        <div className="pointer-events-none absolute -top-40 right-0 size-[520px] glow-amber opacity-50" />
        <Container className="relative">
          <Link to="/projects" className="inline-flex items-center gap-1 text-[13px] text-paper/60 hover:text-paper">
            <ArrowLeft className="size-3.5" /> All projects
          </Link>
          <div className="mt-5">
            <Eyebrow tone="dark">{project.sector}</Eyebrow>
          </div>
          <h1 className="mt-4 max-w-4xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{project.title}</h1>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[14px] text-paper/70">
            <li className="flex items-center gap-2">
              <Building className="size-4 text-primary" /> {project.clientName}
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="size-4 text-primary" /> {project.location}
            </li>
            {project.year > 0 && (
              <li className="flex items-center gap-2">
                <CalendarDays className="size-4 text-primary" /> Completed {project.year}
              </li>
            )}
          </ul>
          <dl className="mt-10 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:max-w-2xl">
            {project.highlights.map((h) => (
              <div key={h.label} className="bg-ink/80 px-4 py-5 sm:px-6">
                <dd className="text-lg font-semibold break-words text-primary sm:text-xl">{h.value}</dd>
                <dt className="mt-1 text-[12.5px] text-paper/60">{h.label}</dt>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Container className="py-14 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <Img key={hero} mediaId={hero} width={1400} className="aspect-[16/10] animate-in rounded-2xl fade-in-0" />
            {project.imageIds.length > 1 && (
              <div className="mt-3 grid grid-cols-4 gap-3">
                {project.imageIds.map((id, i) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`Show image ${i + 1}`}
                    aria-pressed={i === active}
                    className={cn('cursor-pointer overflow-hidden rounded-xl border-2 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50', i === active ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100')}
                  >
                    <Img mediaId={id} width={300} className="aspect-[4/3]" />
                  </button>
                ))}
              </div>
            )}
          </div>
          <Reveal>
            <h2 className="text-2xl font-semibold tracking-tight text-ink">The brief and the outcome</h2>
            <p className="mt-3 text-[16px] font-medium text-ink/80">{project.summary}</p>
            {/* Trusted prototype content authored in the admin. */}
            <div className="prose-lumen mt-4 text-[15.5px] text-ink/75" dangerouslySetInnerHTML={{ __html: project.description }} />
          </Reveal>
        </div>

        {used.length > 0 && (
          <section className="mt-20" aria-labelledby="used">
            <h2 id="used" className="mb-6 text-2xl font-semibold tracking-tight text-ink">
              Products used
            </h2>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {used.map((p) => p && <ProductCard key={p.id} product={p} categoryName={byId.get(p.categoryId)?.name} />)}
            </div>
          </section>
        )}
      </Container>
      <QuoteBand />
    </>
  )
}
