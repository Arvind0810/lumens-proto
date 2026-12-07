import { Link } from 'react-router'
import { Img } from '@/components/Img'
import type { BlogPost } from '@/data/types'
import { cn, fmtDate } from '@/lib/utils'

export function BlogCard({ post, className, tone = 'light' }: { post: BlogPost; className?: string; tone?: 'light' | 'dark' }) {
  return (
    <Link to={`/blogs/${post.slug}`} className={cn('group flex flex-col rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50', className)}>
      <Img mediaId={post.coverId} width={800} className="aspect-[16/10] rounded-2xl" imgClassName="transition duration-500 group-hover:scale-[1.03]" />
      <div className="mt-4 flex flex-wrap items-center gap-2 text-[12px]">
        {post.tags.slice(0, 2).map((t) => (
          <span key={t} className={cn('rounded-full px-2 py-0.5 font-medium', tone === 'dark' ? 'bg-white/10 text-paper/80' : 'bg-primary/12 text-amber-strong')}>
            {t}
          </span>
        ))}
        <span className={tone === 'dark' ? 'text-paper/50' : 'text-muted-foreground'}>
          {post.publishedAt ? fmtDate(post.publishedAt) : 'Draft'} · {post.readMinutes} min read
        </span>
      </div>
      <h3 className={cn('mt-2 text-lg leading-snug font-semibold tracking-tight text-balance group-hover:underline group-hover:decoration-primary group-hover:underline-offset-4', tone === 'dark' ? 'text-paper' : 'text-ink')}>
        {post.title}
      </h3>
      <p className={cn('mt-2 line-clamp-2 text-[14px] leading-relaxed', tone === 'dark' ? 'text-paper/60' : 'text-muted-foreground')}>{post.excerpt}</p>
    </Link>
  )
}
