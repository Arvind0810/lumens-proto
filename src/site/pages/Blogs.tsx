import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { ArrowRight, Newspaper } from 'lucide-react'
import { Img } from '@/components/Img'
import { Reveal } from '@/components/Reveal'
import { cn, fmtDate } from '@/lib/utils'
import { BlogCard } from '../components/BlogCard'
import { Container, PageHero } from '../components/Section'
import { useDocTitle, usePublishedBlogs } from '../components/hooks'

export default function BlogsPage() {
  useDocTitle('Insights')
  const posts = usePublishedBlogs()
  const [params, setParams] = useSearchParams()
  const tag = params.get('tag') ?? ''
  const tags = useMemo(() => [...new Set(posts.flatMap((p) => p.tags))].sort(), [posts])
  const shown = tag ? posts.filter((p) => p.tags.includes(tag)) : posts
  const [lead, ...rest] = shown

  const setTag = (t: string) => setParams(t ? { tag: t } : {}, { replace: true })

  return (
    <>
      <PageHero eyebrow="Insights" title="Practical notes on lighting, energy and specification" description="Written by the engineers who survey sites, design optics and commission installations." mediaId="m-pendants-copper" />
      <Container className="py-12 lg:py-16">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Filter by topic">
          {['', ...tags].map((t) => (
            <button
              key={t || 'all'}
              type="button"
              aria-pressed={tag === t}
              onClick={() => setTag(t)}
              className={cn(
                'shrink-0 cursor-pointer rounded-full border px-4 py-1.5 text-[13.5px] font-medium whitespace-nowrap transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                tag === t ? 'border-ink bg-ink text-paper' : 'bg-card text-ink/75 hover:border-ink/30',
              )}
            >
              {t || 'All topics'}
            </button>
          ))}
        </div>

        {!lead ? (
          <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed bg-card py-16 text-center">
            <Newspaper className="size-10 text-amber-strong" />
            <p className="mt-3 font-medium">No articles on this topic yet</p>
          </div>
        ) : (
          <>
            <Reveal className="mt-8">
              <Link to={`/blogs/${lead.slug}`} className="group grid overflow-hidden rounded-2xl border bg-card outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:grid-cols-[1.2fr_1fr]">
                <Img mediaId={lead.coverId} width={1400} className="aspect-[16/10] lg:aspect-auto lg:h-full" imgClassName="transition duration-700 group-hover:scale-[1.03]" />
                <div className="flex flex-col justify-center p-6 sm:p-10">
                  <p className="text-[12px] font-medium tracking-[0.14em] text-amber-strong uppercase">Latest · {lead.publishedAt && fmtDate(lead.publishedAt)}</p>
                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-balance text-ink sm:text-3xl">{lead.title}</h2>
                  <p className="mt-3 text-[15.5px] leading-relaxed text-muted-foreground">{lead.excerpt}</p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-ink">
                    Read article <ArrowRight className="size-4 transition group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            </Reveal>
            <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((p, i) => (
                <Reveal key={p.id} delay={(i % 3) * 60}>
                  <BlogCard post={p} />
                </Reveal>
              ))}
            </div>
          </>
        )}
      </Container>
    </>
  )
}
