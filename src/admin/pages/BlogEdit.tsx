import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ExternalLink, FileQuestion, Loader2, Send, Undo2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input, Textarea } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { emptySeo } from '@/data/seed/catalogue'
import type { BlogPost } from '@/data/types'
import { slugify } from '@/lib/slug'
import { fmtDateTime, uid } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { EmptyState } from '../components/EmptyState'
import { Field } from '../components/Field'
import { fakeSave, useCurrentUser, useDraft } from '../components/hooks'
import { ImageSlot } from '../components/MediaPicker'
import { PageHeader } from '../components/PageHeader'
import { RichTextEditor } from '../components/RichTextEditor'
import { SaveBar } from '../components/SaveBar'
import { PublishBadge } from '../components/status'
import { TagsInput } from '../components/TagsInput'
import { Section, StatusSelect } from '../secondary/kit'

const EXCERPT_MAX = 200
const META_TITLE_MAX = 60
const META_DESC_MAX = 160
const WORDS_PER_MINUTE = 180

type Errors = Partial<Record<'title' | 'slug' | 'excerpt', string>>

function newPost(authorId: string): BlogPost {
  const now = new Date().toISOString()
  return {
    id: uid('b'),
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    coverId: null,
    tags: [],
    authorId,
    status: 'draft',
    publishedAt: null,
    readMinutes: 3,
    seo: emptySeo(),
    createdAt: now,
    updatedAt: now,
  }
}

export default function AdminBlogEditPage() {
  const { id } = useParams()
  return <BlogEditor key={id ?? 'new'} id={id} />
}

function BlogEditor({ id }: { id?: string }) {
  const existing = useDemoStore((s) => (id ? s.blogs.find((b) => b.id === id) : undefined))
  const { user } = useCurrentUser()
  if (id && !existing) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Post not found"
        description="It may have been deleted, or the demo data was reset."
        action={
          <Button asChild variant="outline">
            <Link to="/admin/blogs">Back to blogs</Link>
          </Button>
        }
      />
    )
  }
  return <BlogForm initial={existing ?? newPost(user.id)} isNew={!existing} />
}

function BlogForm({ initial, isNew }: { initial: BlogPost; isNew: boolean }) {
  const blogs = useDemoStore((s) => s.blogs)
  const users = useDemoStore((s) => s.users)
  const upsert = useDemoStore((s) => s.upsert)
  const log = useDemoStore((s) => s.log)
  const navigate = useNavigate()
  const { draft, setDraft, patch, dirty, discard, commit } = useDraft(initial)
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    document.title = `${draft.title || 'New post'} | Blogs | Lumens LED Admin`
  }, [draft.title])

  const tagSuggestions = useMemo(() => [...new Set(blogs.flatMap((b) => b.tags))].sort(), [blogs])

  const validate = (b: BlogPost): Errors => {
    const e: Errors = {}
    if (!b.title.trim()) e.title = 'Give the post a title'
    if (!b.slug.trim()) e.slug = 'Slug is required'
    else if (blogs.some((o) => o.id !== b.id && o.slug === b.slug)) e.slug = 'Another post already uses this slug'
    if (!b.excerpt.trim()) e.excerpt = 'Write a short excerpt for listings and search results'
    else if (b.excerpt.length > EXCERPT_MAX) e.excerpt = `Keep the excerpt under ${EXCERPT_MAX} characters`
    return e
  }

  const save = async (status = draft.status) => {
    const now = new Date().toISOString()
    const wasPublished = !isNew && initial.status === 'published'
    const publishing = status === 'published' && !wasPublished
    const unpublishing = status === 'draft' && wasPublished
    const next: BlogPost = {
      ...draft,
      status,
      publishedAt: publishing ? now : draft.publishedAt,
      readMinutes: Math.max(2, Math.round(draft.content.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE)),
      updatedAt: now,
    }
    const e = validate(next)
    setErrors(e)
    if (Object.keys(e).length) {
      toast.error('Please fix the highlighted fields')
      return
    }
    setSaving(true)
    await fakeSave()
    upsert('blogs', next)
    commit(next)
    setSaving(false)
    if (publishing) {
      log('published blog post', next.title, `/admin/blogs/${next.id}`)
      toast.success('Post published', { description: 'It now appears in Latest insights on the website.' })
    } else if (unpublishing) {
      log('unpublished blog post', next.title, `/admin/blogs/${next.id}`)
      toast.success('Post moved to drafts')
    } else {
      if (isNew) log('created blog post', next.title, `/admin/blogs/${next.id}`)
      toast.success(isNew ? 'Draft created' : 'Changes saved')
    }
    if (isNew) navigate(`/admin/blogs/${next.id}`, { replace: true })
  }

  const setTitle = (title: string) => setDraft((d) => ({ ...d, title, slug: slugTouched ? d.slug : slugify(title) }))
  const published = draft.status === 'published'

  return (
    <>
      <PageHeader
        back={{ to: '/admin/blogs', label: 'All posts' }}
        title={
          <span className="flex items-center gap-3">
            <span className="truncate">{draft.title || 'New post'}</span>
            <PublishBadge status={initial.status} />
          </span>
        }
        description={isNew ? 'Draft a new article for the website.' : `Last updated ${fmtDateTime(initial.updatedAt)}`}
        actions={
          <>
            {!isNew && initial.status === 'published' && (
              <Button variant="outline" asChild>
                <a href={`/blogs/${initial.slug}`} target="_blank" rel="noreferrer">
                  <ExternalLink /> View
                </a>
              </Button>
            )}
            {initial.status === 'published' ? (
              <Button variant="outline" onClick={() => save('draft')} disabled={saving}>
                <Undo2 /> Unpublish
              </Button>
            ) : (
              <Button onClick={() => save('published')} disabled={saving}>
                {saving ? <Loader2 className="animate-spin" /> : <Send />} Publish
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          <Section title="Post">
            <Field label="Title" htmlFor="title" required error={errors.title}>
              <Input id="title" value={draft.title} onChange={(e) => setTitle(e.target.value)} aria-invalid={!!errors.title} placeholder="e.g. How to light a cold storage warehouse" />
            </Field>
            <Field label="Slug" htmlFor="slug" required error={errors.slug} hint={<span className="font-mono">/blogs/{draft.slug || 'your-post'}</span>}>
              <Input
                id="slug"
                className="font-mono text-[13px]"
                value={draft.slug}
                onChange={(e) => {
                  setSlugTouched(true)
                  patch({ slug: slugify(e.target.value) })
                }}
                aria-invalid={!!errors.slug}
              />
            </Field>
            <Field label="Excerpt" htmlFor="excerpt" required error={errors.excerpt} count={draft.excerpt.length} max={EXCERPT_MAX}>
              <Textarea id="excerpt" rows={3} value={draft.excerpt} onChange={(e) => patch({ excerpt: e.target.value })} aria-invalid={!!errors.excerpt} placeholder="One or two sentences shown on listing cards." />
            </Field>
            <div className="space-y-1.5">
              <Label htmlFor="content">Content</Label>
              <RichTextEditor id="content" value={draft.content} onChange={(content) => patch({ content })} placeholder="Write the article…" minHeight={340} />
            </div>
          </Section>

          <Section title="Search & sharing" description="How this post looks in Google and when shared on LinkedIn or WhatsApp.">
            <Field label="Meta title" htmlFor="meta-title" count={draft.seo.metaTitle.length} max={META_TITLE_MAX} hint="Defaults to the post title when empty.">
              <Input id="meta-title" value={draft.seo.metaTitle} onChange={(e) => patch({ seo: { ...draft.seo, metaTitle: e.target.value } })} placeholder={draft.title} />
            </Field>
            <Field label="Meta description" htmlFor="meta-desc" count={draft.seo.metaDescription.length} max={META_DESC_MAX}>
              <Textarea id="meta-desc" rows={3} value={draft.seo.metaDescription} onChange={(e) => patch({ seo: { ...draft.seo, metaDescription: e.target.value } })} placeholder={draft.excerpt} />
            </Field>
            <div className="rounded-lg border bg-muted/30 p-3">
              <p className="text-[11px] tracking-wide text-muted-foreground uppercase">Search preview</p>
              <p className="mt-1 truncate text-[15px] text-info">{draft.seo.metaTitle || draft.title || 'Post title'}</p>
              <p className="truncate font-mono text-[11.5px] text-success">lumensled.example/blogs/{draft.slug}</p>
              <p className="line-clamp-2 text-[13px] text-muted-foreground">{draft.seo.metaDescription || draft.excerpt || 'Meta description appears here.'}</p>
            </div>
            <div className="space-y-1.5">
              <Label>Sharing image</Label>
              <div className="max-w-xs">
                <ImageSlot mediaId={draft.seo.shareImageId} onChange={(shareImageId) => patch({ seo: { ...draft.seo, shareImageId } })} label="Defaults to cover image" />
              </div>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-lg border p-3">
              <div>
                <Label htmlFor="noindex">Hide from search engines</Label>
                <p className="mt-1 text-[12.5px] text-muted-foreground">Adds a noindex tag. The post stays reachable by link.</p>
              </div>
              <Switch id="noindex" checked={draft.seo.noIndex} onCheckedChange={(noIndex) => patch({ seo: { ...draft.seo, noIndex } })} />
            </div>
          </Section>
        </div>

        <div className="space-y-6">
          <Section title="Publishing">
            <Field label="Status" htmlFor="status" hint={published && draft.publishedAt ? `Published ${fmtDateTime(draft.publishedAt)}` : 'Drafts are only visible in the admin.'}>
              <StatusSelect id="status" value={draft.status} onChange={(status) => patch({ status })} />
            </Field>
            <Field label="Author" htmlFor="author">
              <Select value={draft.authorId} onValueChange={(authorId) => patch({ authorId })}>
                <SelectTrigger id="author">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={u.id}>
                      {u.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </Section>
          <Section title="Cover image">
            <ImageSlot mediaId={draft.coverId} onChange={(coverId) => patch({ coverId })} label="Choose a cover image" />
          </Section>
          <Section title="Tags">
            <Field label="Tags" htmlFor="tags" hint="Used for filtering on the blog page.">
              <TagsInput id="tags" value={draft.tags} onChange={(tags) => patch({ tags })} suggestions={tagSuggestions} />
            </Field>
          </Section>
        </div>
      </div>

      <SaveBar dirty={dirty || isNew} saving={saving} onSave={() => save()} onDiscard={isNew ? () => navigate('/admin/blogs') : discard} saveLabel={isNew ? 'Save draft' : 'Save changes'} />
    </>
  )
}
