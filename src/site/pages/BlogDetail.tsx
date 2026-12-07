import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, Clock } from 'lucide-react'
import { Img } from '@/components/Img'
import { Reveal } from '@/components/Reveal'
import { UserAvatar } from '@/components/ui/avatar'
import { fmtDate } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { BlogCard } from '../components/BlogCard'
import { QuoteBand } from '../components/QuoteBand'
import { Container } from '../components/Section'
import { useDocTitle, usePublishedBlogs } from '../components/hooks'
import NotFoundPage from './NotFound'

const RELATED_COUNT = 3

export default function BlogDetailPage() {
  const { slug } = useParams()
  const posts = usePublishedBlogs()
  const users = useDemoStore((s) => s.users)
  const post = posts.find((p) => p.slug === slug)
  useDocTitle(post?.title ?? 'Article not found')

  const related = useMemo(() => {
    if (!post) return []
    const scored = posts
      .filter((p) => p.id !== post.id)
      .map((p) => ({ p, score: p.tags.filter((t) => post.tags.includes(t)).length }))
      .sort((a, b) => b.score - a.score)
    return scored.slice(0, RELATED_COUNT).map((s) => s.p)
  }, [post, posts])

  if (!post) return <NotFoundPage what="article" />
  const author = users.find((u) => u.id === post.authorId)

  return (
    <>
      <article className="pt-24 lg:pt-28">
        <Container className="max-w-3xl">
          <Link to="/blogs" className="inline-flex items-center gap-1 text-[13px] text-muted-foreground hover:text-ink">
            <ArrowLeft className="size-3.5" /> All insights
          </Link>
          <div className="mt-6 flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <Link key={t} to={`/blogs?tag=${encodeURIComponent(t)}`} className="rounded-full bg-primary/12 px-2.5 py-0.5 text-[12.5px] font-medium text-amber-strong hover:bg-primary/20">
                {t}
              </Link>
            ))}
          </div>
          <h1 className="mt-4 text-3xl leading-tight font-semibold tracking-tight text-balance text-ink sm:text-[44px]">{post.title}</h1>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{post.excerpt}</p>
          <div className="mt-6 flex items-center gap-3 border-y py-4">
            {author && <UserAvatar name={author.name} color={author.avatarColor} className="size-10 text-[12px]" />}
            <div className="text-[14px]">
              <p className="font-medium text-ink">{author?.name ?? 'Lumen editorial team'}</p>
              <p className="flex items-center gap-2 text-muted-foreground">
                {author?.title && <span>{author.title}</span>}
                {author?.title && <span aria-hidden>·</span>}
                {post.publishedAt && <time dateTime={post.publishedAt}>{fmtDate(post.publishedAt)}</time>}
                <span aria-hidden>·</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="size-3.5" /> {post.readMinutes} min read
                </span>
              </p>
            </div>
          </div>
        </Container>
        <Container className="mt-8 max-w-5xl">
          <Img mediaId={post.coverId} width={1800} className="aspect-[2/1] rounded-2xl" eager />
        </Container>
        <Container className="max-w-3xl">
          {/* Article HTML is authored in the admin rich-text editor (trusted prototype content). */}
          <div className="prose-lumen mt-10 text-[17px] text-ink/85" dangerouslySetInnerHTML={{ __html: post.content }} />
        </Container>
      </article>

      {related.length > 0 && (
        <section className="mt-20 bg-[#F3EEE6] py-16 sm:py-20" aria-labelledby="related">
          <Container>
            <h2 id="related" className="mb-8 text-2xl font-semibold tracking-tight text-ink">
              Keep reading
            </h2>
            <div className="grid gap-8 md:grid-cols-3">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 60}>
                  <BlogCard post={p} />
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
