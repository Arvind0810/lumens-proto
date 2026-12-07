import { Link } from 'react-router'
import { MapPin } from 'lucide-react'
import { Img } from '@/components/Img'
import type { Project } from '@/data/types'
import { cn } from '@/lib/utils'

export function ProjectCard({ project, className, large }: { project: Project; className?: string; large?: boolean }) {
  return (
    <Link
      to={`/projects/${project.slug}`}
      className={cn('group relative block overflow-hidden rounded-2xl bg-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50', className)}
    >
      <Img mediaId={project.imageIds[0]} width={large ? 1200 : 800} className={cn('opacity-85', large ? 'aspect-[4/3] lg:aspect-auto lg:h-full' : 'aspect-[4/3]')} imgClassName="transition duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-[12px]">
          <span className="rounded-full bg-primary px-2 py-0.5 font-medium text-ink">{project.sector}</span>
          <span className="inline-flex items-center gap-1 text-white/75">
            <MapPin className="size-3" /> {project.location}
          </span>
        </div>
        <h3 className={cn('mt-2 font-semibold tracking-tight text-balance', large ? 'text-2xl' : 'text-lg')}>{project.title}</h3>
        <p className="mt-1 text-[13px] text-white/70">{project.clientName}</p>
        {large && (
          <dl className="mt-4 hidden gap-6 sm:flex">
            {project.highlights.map((h) => (
              <div key={h.label}>
                <dt className="text-[11px] tracking-wide text-white/60 uppercase">{h.label}</dt>
                <dd className="font-mono text-lg font-semibold text-primary">{h.value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Link>
  )
}
