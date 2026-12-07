import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { ExternalLink, Eye, EyeOff, Newspaper, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { UserAvatar } from '@/components/ui/avatar'
import { Img } from '@/components/Img'
import type { BlogPost, PublishStatus } from '@/data/types'
import { fmtDate } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { useUserLookup } from '../components/hooks'
import { TableSkeleton, useFakeLoading } from '../components/loading'
import { PageHeader } from '../components/PageHeader'
import { Pagination, usePaged } from '../components/Pagination'
import { SearchInput } from '../components/SearchInput'
import { PublishBadge } from '../components/status'
import { FilterSelect, ListCard, RowActions } from '../secondary/kit'

const PAGE_SIZE = 8
type StatusFilter = 'all' | PublishStatus

export default function AdminBlogsPage() {
  const blogs = useDemoStore((s) => s.blogs)
  const upsert = useDemoStore((s) => s.upsert)
  const remove = useDemoStore((s) => s.remove)
  const log = useDemoStore((s) => s.log)
  const users = useUserLookup()
  const navigate = useNavigate()
  const loading = useFakeLoading()
  const [q, setQ] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [page, setPage] = useState(1)
  const [toDelete, setToDelete] = useState<BlogPost | null>(null)

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return blogs
      .filter((b) => status === 'all' || b.status === status)
      .filter((b) => !term || b.title.toLowerCase().includes(term) || b.tags.some((t) => t.toLowerCase().includes(term)))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [blogs, q, status])
  const { pageItems, pageCount, current } = usePaged(filtered, page, PAGE_SIZE)

  const togglePublish = (b: BlogPost) => {
    const publishing = b.status === 'draft'
    const now = new Date().toISOString()
    upsert('blogs', { ...b, status: publishing ? 'published' : 'draft', publishedAt: publishing ? now : b.publishedAt, updatedAt: now })
    log(publishing ? 'published blog post' : 'unpublished blog post', b.title, `/admin/blogs/${b.id}`)
    toast.success(publishing ? 'Post published' : 'Post moved to drafts', { description: b.title })
  }

  return (
    <>
      <PageHeader
        title="Blogs"
        description="Articles and insights published on the website."
        actions={
          <Button asChild>
            <Link to="/admin/blogs/new">
              <Plus /> New post
            </Link>
          </Button>
        }
      />
      <ListCard
        toolbar={
          <>
            <SearchInput
              value={q}
              onChange={(v) => {
                setQ(v)
                setPage(1)
              }}
              placeholder="Search title or tag"
              className="flex-1"
              label="Search posts"
            />
            <FilterSelect
              label="Filter by status"
              value={status}
              onChange={(v) => {
                setStatus(v)
                setPage(1)
              }}
              options={[
                { value: 'all', label: 'All statuses' },
                { value: 'published', label: 'Published' },
                { value: 'draft', label: 'Draft' },
              ]}
            />
          </>
        }
      >
        {loading ? (
          <TableSkeleton rows={6} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title={blogs.length ? 'No posts match your filters' : 'No blog posts yet'}
            description={blogs.length ? 'Try a different search or status.' : 'Share project stories and lighting know-how with your customers.'}
            action={
              <Button asChild>
                <Link to="/admin/blogs/new">
                  <Plus /> Write a post
                </Link>
              </Button>
            }
          />
        ) : (
          <>
            <Table className="text-[13px]">
              <TableHeader>
                <TableRow>
                  <TableHead>Post</TableHead>
                  <TableHead>Tags</TableHead>
                  <TableHead>Author</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Published</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="w-10">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageItems.map((b) => {
                  const author = users.get(b.authorId)
                  return (
                    <TableRow key={b.id}>
                      <TableCell className="min-w-72 max-w-[440px]">
                        <Link to={`/admin/blogs/${b.id}`} className="flex items-center gap-3">
                          <Img mediaId={b.coverId} width={160} className="h-10 w-14 shrink-0 rounded-md" />
                          <span className="min-w-0">
                            <span className="line-clamp-1 font-medium hover:text-amber-strong">{b.title}</span>
                            <span className="block truncate font-mono text-[11.5px] text-muted-foreground">/blogs/{b.slug}</span>
                          </span>
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 whitespace-nowrap">
                          {b.tags.slice(0, 1).map((t) => (
                            <span key={t} className="rounded-md bg-secondary px-1.5 py-0.5 text-[11.5px]">
                              {t}
                            </span>
                          ))}
                          {b.tags.length > 1 && <span className="text-[11.5px] text-muted-foreground">+{b.tags.length - 1}</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        {author && (
                          <span className="flex items-center gap-2 whitespace-nowrap">
                            <UserAvatar name={author.name} color={author.avatarColor} className="size-6 text-[9px]" />
                            {author.name}
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <PublishBadge status={b.status} />
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{b.publishedAt ? fmtDate(b.publishedAt) : '—'}</TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{fmtDate(b.updatedAt)}</TableCell>
                      <TableCell>
                        <RowActions label={b.title}>
                          <DropdownMenuItem onSelect={() => navigate(`/admin/blogs/${b.id}`)}>
                            <Pencil /> Edit
                          </DropdownMenuItem>
                          {b.status === 'published' && (
                            <DropdownMenuItem onSelect={() => window.open(`/blogs/${b.slug}`, '_blank', 'noopener')}>
                              <ExternalLink /> View on site
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem onSelect={() => togglePublish(b)}>
                            {b.status === 'draft' ? <Eye /> : <EyeOff />}
                            {b.status === 'draft' ? 'Publish' : 'Unpublish'}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem variant="destructive" onSelect={() => setToDelete(b)}>
                            <Trash2 /> Delete
                          </DropdownMenuItem>
                        </RowActions>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
            <Pagination page={current} pageCount={pageCount} total={filtered.length} pageSize={PAGE_SIZE} onPage={setPage} />
          </>
        )}
      </ListCard>
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete this post?"
        description={`“${toDelete?.title}” will be removed from the website and the admin. This can't be undone.`}
        onConfirm={() => {
          if (!toDelete) return
          remove('blogs', toDelete.id)
          log('deleted blog post', toDelete.title)
          toast.success('Post deleted')
          setToDelete(null)
        }}
      />
    </>
  )
}
