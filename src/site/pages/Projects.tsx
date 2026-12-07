import { useMemo, useState } from 'react'
import { FolderSearch } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import type { Project } from '@/data/types'
import { cn } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ProjectCard } from '../components/ProjectCard'
import { QuoteBand } from '../components/QuoteBand'
import { Container, PageHero } from '../components/Section'
import { useDocTitle } from '../components/hooks'

const ALL = 'All sectors'

export default function ProjectsPage() {
  useDocTitle('Projects')
  const projects = useDemoStore((s) => s.projects)
  const [sector, setSector] = useState<string>(ALL)
  const published = useMemo(() => projects.filter((p) => p.status === 'published').sort((a, b) => a.sortOrder - b.sortOrder), [projects])
  const sectors = useMemo(() => [ALL, ...new Set(published.map((p) => p.sector))] as (Project['sector'] | typeof ALL)[], [published])
  const shown = sector === ALL ? published : published.filter((p) => p.sector === sector)

  return (
    <>
      <PageHero
        eyebrow="Case studies"
        title="Projects measured in lux, kilowatt-hours and payback"
        description="From 9-floor headquarters to 38 km of smart streets: a selection of installations we designed, supplied and commissioned."
        mediaId="m-city-dusk"
      />
      <Container className="py-12 lg:py-16">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Filter by sector">
          {sectors.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={sector === s}
              onClick={() => setSector(s)}
              className={cn(
                'shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-[13.5px] font-medium whitespace-nowrap transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                sector === s ? 'border-ink bg-ink text-paper' : 'bg-card text-ink/75 hover:border-ink/30',
              )}
            >
              {s}
            </button>
          ))}
        </div>
        {shown.length ? (
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {shown.map((p, i) => (
              <Reveal key={p.id} delay={(i % 3) * 60}>
                <ProjectCard project={p} />
                <p className="mt-3 line-clamp-2 px-1 text-[14px] leading-relaxed text-muted-foreground">{p.summary}</p>
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed bg-card py-16 text-center">
            <FolderSearch className="size-10 text-amber-strong" />
            <p className="mt-3 font-medium">No case studies in this sector yet</p>
          </div>
        )}
      </Container>
      <QuoteBand />
    </>
  )
}
