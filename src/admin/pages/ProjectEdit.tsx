import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { FileQuestion, Plus, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input, Textarea } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import type { Project } from '@/data/types'
import { slugify } from '@/lib/slug'
import { uid } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { EmptyState } from '../components/EmptyState'
import { Field } from '../components/Field'
import { fakeSave, useDraft } from '../components/hooks'
import { PageHeader } from '../components/PageHeader'
import { RichTextEditor } from '../components/RichTextEditor'
import { SaveBar } from '../components/SaveBar'
import { PublishBadge } from '../components/status'
import { SECTORS } from '../secondary/constants'
import { ImageList } from '../secondary/ImageList'
import { Section, StatusSelect } from '../secondary/kit'
import { ProductMultiSelect } from '../secondary/ProductMultiSelect'

const SUMMARY_MAX = 200
type Errors = Partial<Record<'title' | 'slug' | 'clientName' | 'location' | 'summary', string>>

export default function AdminProjectEditPage() {
  const { id } = useParams()
  const existing = useDemoStore((s) => (id ? s.projects.find((p) => p.id === id) : undefined))
  const count = useDemoStore((s) => s.projects.length)
  if (id && !existing) {
    return (
      <EmptyState
        icon={FileQuestion}
        title="Project not found"
        action={
          <Button asChild variant="outline">
            <Link to="/admin/projects">Back to projects</Link>
          </Button>
        }
      />
    )
  }
  const blank: Project = {
    id: uid('pr'), title: '', slug: '', clientName: '', location: '', sector: 'Office', year: new Date().getFullYear(),
    summary: '', description: '', imageIds: [], productIds: [], highlights: [], status: 'draft', featured: false, sortOrder: count + 1,
  }
  return <ProjectForm key={id ?? 'new'} initial={existing ?? blank} isNew={!existing} />
}

function ProjectForm({ initial, isNew }: { initial: Project; isNew: boolean }) {
  const projects = useDemoStore((s) => s.projects)
  const upsert = useDemoStore((s) => s.upsert)
  const log = useDemoStore((s) => s.log)
  const navigate = useNavigate()
  const { draft, setDraft, patch, dirty, discard, commit } = useDraft(initial)
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)

  const save = async () => {
    const e: Errors = {}
    if (!draft.title.trim()) e.title = 'Title is required'
    if (!draft.slug) e.slug = 'Slug is required'
    else if (projects.some((p) => p.id !== draft.id && p.slug === draft.slug)) e.slug = 'Slug already in use'
    if (!draft.clientName.trim()) e.clientName = 'Client is required'
    if (!draft.location.trim()) e.location = 'Location is required'
    if (!draft.summary.trim()) e.summary = 'Add a one-line summary'
    setErrors(e)
    if (Object.keys(e).length) {
      toast.error('Please fix the highlighted fields')
      return
    }
    setSaving(true)
    await fakeSave()
    upsert('projects', draft)
    commit(draft)
    setSaving(false)
    if (isNew || (draft.status === 'published' && initial.status !== 'published')) {
      log(draft.status === 'published' ? 'published project' : 'created project', draft.title, `/admin/projects/${draft.id}`)
    }
    toast.success(isNew ? 'Project created' : 'Project saved')
    if (isNew) navigate(`/admin/projects/${draft.id}`, { replace: true })
  }

  const setHighlight = (i: number, p: Partial<{ label: string; value: string }>) =>
    patch({ highlights: draft.highlights.map((h, j) => (j === i ? { ...h, ...p } : h)) })

  return (
    <>
      <PageHeader
        back={{ to: '/admin/projects', label: 'All projects' }}
        title={
          <span className="flex items-center gap-3">
            <span className="truncate">{draft.title || 'New project'}</span>
            {!isNew && <PublishBadge status={initial.status} />}
          </span>
        }
        description="Case study details shown on the website."
      />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          <Section title="Details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Title" htmlFor="pj-title" required error={errors.title} className="sm:col-span-2">
                <Input
                  id="pj-title"
                  value={draft.title}
                  aria-invalid={!!errors.title}
                  onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value, slug: slugTouched ? d.slug : slugify(e.target.value) }))}
                />
              </Field>
              <Field label="Slug" htmlFor="pj-slug" required error={errors.slug} className="sm:col-span-2">
                <Input
                  id="pj-slug"
                  className="font-mono text-[13px]"
                  value={draft.slug}
                  aria-invalid={!!errors.slug}
                  onChange={(e) => {
                    setSlugTouched(true)
                    patch({ slug: slugify(e.target.value) })
                  }}
                />
              </Field>
              <Field label="Client" htmlFor="pj-client" required error={errors.clientName}>
                <Input id="pj-client" value={draft.clientName} aria-invalid={!!errors.clientName} onChange={(e) => patch({ clientName: e.target.value })} />
              </Field>
              <Field label="Location" htmlFor="pj-loc" required error={errors.location}>
                <Input id="pj-loc" value={draft.location} aria-invalid={!!errors.location} onChange={(e) => patch({ location: e.target.value })} placeholder="City, State" />
              </Field>
              <Field label="Sector" htmlFor="pj-sector">
                <Select value={draft.sector} onValueChange={(v) => patch({ sector: v as Project['sector'] })}>
                  <SelectTrigger id="pj-sector">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {SECTORS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field label="Year" htmlFor="pj-year">
                <Input id="pj-year" type="number" value={draft.year} onChange={(e) => patch({ year: Number(e.target.value) || draft.year })} />
              </Field>
              <Field label="Summary" htmlFor="pj-summary" required error={errors.summary} count={draft.summary.length} max={SUMMARY_MAX} className="sm:col-span-2">
                <Textarea id="pj-summary" rows={2} value={draft.summary} aria-invalid={!!errors.summary} onChange={(e) => patch({ summary: e.target.value })} />
              </Field>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pj-desc">Description</Label>
              <RichTextEditor id="pj-desc" value={draft.description} onChange={(description) => patch({ description })} placeholder="The brief, the solution and the outcome…" />
            </div>
          </Section>
          <Section title="Gallery" description="The first image is used as the cover.">
            <ImageList value={draft.imageIds} onChange={(imageIds) => patch({ imageIds })} />
          </Section>
          <Section
            title="Highlights"
            description="Key figures shown on the case study, e.g. Energy saved / 61%."
            action={
              <Button variant="outline" size="sm" onClick={() => patch({ highlights: [...draft.highlights, { label: '', value: '' }] })}>
                <Plus /> Add
              </Button>
            }
          >
            {draft.highlights.length === 0 && <p className="text-[13px] text-muted-foreground">No highlights yet.</p>}
            {draft.highlights.map((h, i) => (
              <div key={i} className="flex items-end gap-2">
                <Field label="Label" htmlFor={`hl-l-${i}`} className="flex-1">
                  <Input id={`hl-l-${i}`} value={h.label} onChange={(e) => setHighlight(i, { label: e.target.value })} />
                </Field>
                <Field label="Value" htmlFor={`hl-v-${i}`} className="w-32">
                  <Input id={`hl-v-${i}`} value={h.value} onChange={(e) => setHighlight(i, { value: e.target.value })} />
                </Field>
                <Button variant="ghost" size="icon" onClick={() => patch({ highlights: draft.highlights.filter((_, j) => j !== i) })} aria-label="Remove highlight">
                  <X />
                </Button>
              </div>
            ))}
          </Section>
        </div>
        <div className="space-y-6">
          <Section title="Publishing">
            <Field label="Status" htmlFor="pj-status">
              <StatusSelect id="pj-status" value={draft.status} onChange={(status) => patch({ status })} />
            </Field>
            <div className="flex items-center justify-between">
              <Label htmlFor="pj-featured">Featured on home page</Label>
              <Switch id="pj-featured" checked={draft.featured} onCheckedChange={(featured) => patch({ featured })} />
            </div>
            <Field label="Sort order" htmlFor="pj-sort">
              <Input id="pj-sort" type="number" min={1} value={draft.sortOrder} onChange={(e) => patch({ sortOrder: Number(e.target.value) || 1 })} />
            </Field>
          </Section>
          <Section title="Products used">
            <ProductMultiSelect id="pj-products" value={draft.productIds} onChange={(productIds) => patch({ productIds })} />
          </Section>
        </div>
      </div>
      <SaveBar dirty={dirty || isNew} saving={saving} onSave={save} onDiscard={isNew ? () => navigate('/admin/projects') : discard} saveLabel={isNew ? 'Create project' : 'Save changes'} />
    </>
  )
}
