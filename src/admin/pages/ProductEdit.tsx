import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useBlocker, useNavigate, useParams } from 'react-router'
import { Boxes, ExternalLink, FileText, Globe, Image as ImageIcon, Info, Link2, ListTree, Loader2, Send, Tags } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { emptySeo } from '@/data/seed/catalogue'
import type { Product, PublishStatus, SpecGroup } from '@/data/types'
import { slugify } from '@/lib/slug'
import { cn, fmtDateTime, uid } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Field } from '../components/Field'
import { PageHeader } from '../components/PageHeader'
import { RichTextEditor } from '../components/RichTextEditor'
import { SaveBar } from '../components/SaveBar'
import { PublishBadge } from '../components/status'
import { TagsInput } from '../components/TagsInput'
import { fakeSave, useDraft } from '../components/hooks'
import { Section } from '../product-form/Section'
import { DocumentsEditor, ImagesEditor, RelatedEditor, SeoEditor, SpecsEditor } from '../product-form/sections'

const SHORT_DESC_MAX = 200

const SECTIONS = [
  { id: 'details', label: 'Details', icon: Info },
  { id: 'images', label: 'Images', icon: ImageIcon },
  { id: 'specs', label: 'Specifications', icon: ListTree },
  { id: 'documents', label: 'Documents', icon: FileText },
  { id: 'applications', label: 'Applications', icon: Tags },
  { id: 'related', label: 'Related products', icon: Link2 },
  { id: 'seo', label: 'Search & sharing', icon: Globe },
] as const

type Errors = Partial<Record<'name' | 'slug' | 'sku' | 'categoryId' | 'shortDescription' | 'images', string>>

function blankProduct(): Product {
  const now = new Date().toISOString()
  const group = (name: string, labels: [string, string][]): SpecGroup => ({
    id: uid('grp'),
    name,
    rows: labels.map(([label, unit]) => ({ id: uid('row'), label, value: '', unit })),
  })
  return {
    id: uid('p'),
    name: '',
    slug: '',
    sku: '',
    categoryId: '',
    shortDescription: '',
    description: '',
    images: [],
    specGroups: [
      group('Electrical', [['Power', 'W'], ['Input voltage', ''], ['Power factor', '']]),
      group('Optical', [['Luminous flux', 'lm'], ['Colour temperature', ''], ['Colour rendering (CRI)', 'Ra'], ['Beam angle', '']]),
      group('Physical', [['Dimensions', 'mm'], ['Ingress protection', ''], ['Warranty', 'years']]),
    ],
    documents: [],
    applications: [],
    relatedIds: [],
    seo: emptySeo(),
    status: 'draft',
    featured: false,
    sortOrder: 99,
    wattage: 0,
    lumens: 0,
    cct: '',
    createdAt: now,
    updatedAt: now,
  }
}

/** Keeps the headline figures on product cards in sync with the spec table. */
function deriveHeadlineFigures(p: Product): Pick<Product, 'wattage' | 'lumens' | 'cct'> {
  const rows = p.specGroups.flatMap((g) => g.rows)
  const find = (re: RegExp) => rows.find((r) => re.test(r.label))?.value ?? ''
  const num = (v: string) => Number.parseFloat(v.replace(/,/g, ''))
  const wattage = num(find(/^power$/i))
  const lumens = num(find(/luminous flux|lumens/i))
  return {
    wattage: Number.isFinite(wattage) ? wattage : p.wattage,
    lumens: Number.isFinite(lumens) ? lumens : p.lumens,
    cct: find(/colour temperature|cct/i) || p.cct,
  }
}

function SectionNav({ errors }: { errors: Errors }) {
  const errorSections = new Set<string>([
    ...(['name', 'slug', 'sku', 'categoryId', 'shortDescription'] as const).filter((k) => errors[k]).map(() => 'details'),
    ...(errors.images ? ['images'] : []),
  ])
  return (
    <nav aria-label="Form sections" className="hidden rounded-xl border bg-card p-2 xl:block">
      {SECTIONS.map((s) => (
        <a
          key={s.id}
          href={`#${s.id}`}
          onClick={(e) => {
            e.preventDefault()
            document.getElementById(s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }}
          className="flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] text-muted-foreground transition hover:bg-muted hover:text-foreground"
        >
          <s.icon className="size-3.5" />
          <span className="flex-1">{s.label}</span>
          {errorSections.has(s.id) && <span className="size-1.5 rounded-full bg-destructive" aria-label="has errors" />}
        </a>
      ))}
    </nav>
  )
}

function ProductForm({ initial, isNew }: { initial: Product; isNew: boolean }) {
  const navigate = useNavigate()
  const products = useDemoStore((s) => s.products)
  const categories = useDemoStore((s) => s.categories)
  const upsert = useDemoStore((s) => s.upsert)
  const log = useDemoStore((s) => s.log)
  const { draft, patch, dirty, discard, commit } = useDraft(initial)
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [errors, setErrors] = useState<Errors>({})
  const [saving, setSaving] = useState(false)
  // Set synchronously before navigating after a save, so the blocker (which reads the last render) lets it through.
  const skipBlock = useRef(false)

  const parents = categories.filter((c) => !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder)
  const applicationSuggestions = useMemo(() => [...new Set(products.flatMap((p) => p.applications))].sort(), [products])

  // Warn before leaving with unsaved edits (in-app navigation and tab close).
  const blocker = useBlocker(({ currentLocation, nextLocation }) => dirty && !skipBlock.current && currentLocation.pathname !== nextLocation.pathname)
  useEffect(() => {
    if (!dirty) return
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [dirty])

  const setName = (name: string) => {
    patch(slugTouched ? { name } : { name, slug: slugify(name) })
    if (errors.name) setErrors((e) => ({ ...e, name: undefined }))
  }

  const validate = (p: Product): Errors => {
    const next: Errors = {}
    if (!p.name.trim()) next.name = 'Product name is required'
    if (!p.slug.trim()) next.slug = 'Slug is required'
    else if (products.some((o) => o.id !== p.id && o.slug === p.slug)) next.slug = 'Another product already uses this slug'
    if (!p.sku.trim()) next.sku = 'SKU is required'
    else if (products.some((o) => o.id !== p.id && o.sku.toLowerCase() === p.sku.trim().toLowerCase())) next.sku = `SKU ${p.sku} is already in use`
    if (!p.categoryId) next.categoryId = 'Choose a category'
    if (!p.shortDescription.trim()) next.shortDescription = 'Add a short description for product cards'
    else if (p.shortDescription.length > SHORT_DESC_MAX) next.shortDescription = `Keep it under ${SHORT_DESC_MAX} characters`
    if (p.status === 'published' && p.images.length === 0) next.images = 'Add at least one image before publishing'
    return next
  }

  const save = async (statusOverride?: PublishStatus) => {
    const candidate: Product = { ...draft, sku: draft.sku.trim().toUpperCase(), status: statusOverride ?? draft.status }
    const found = validate(candidate)
    setErrors(found)
    const firstError = Object.keys(found)[0]
    if (firstError) {
      toast.error('Please fix the highlighted fields', { description: Object.values(found)[0] })
      document.getElementById(firstError === 'images' ? 'images' : 'details')?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    setSaving(true)
    await fakeSave()
    const saved: Product = { ...candidate, ...deriveHeadlineFigures(candidate), updatedAt: new Date().toISOString() }
    upsert('products', saved)
    const becamePublished = saved.status === 'published' && initial.status !== 'published'
    const becameFeatured = saved.featured && !initial.featured
    log(isNew ? 'created product' : becamePublished ? 'published' : becameFeatured ? 'featured and updated' : 'updated product', saved.name, `/admin/products/${saved.id}`)
    commit(saved)
    setSaving(false)
    toast.success(becamePublished ? `${saved.name} is live on the website` : 'Product saved', {
      description: saved.status === 'published' ? (saved.featured ? 'It appears in the featured carousel on the home page.' : undefined) : 'Saved as a draft. It is not visible on the website.',
      action: saved.status === 'published' ? { label: 'View', onClick: () => window.open(`/products/${saved.slug}`, '_blank') } : undefined,
    })
    if (isNew) {
      skipBlock.current = true
      navigate(`/admin/products/${saved.id}`, { replace: true })
    }
  }

  const errorProps = (key: keyof Errors) => ({
    'aria-invalid': !!errors[key],
    'aria-describedby': errors[key] ? `${key}-error` : undefined,
  })

  return (
    <>
      <PageHeader
        back={{ to: '/admin/products', label: 'Products' }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {draft.name || (isNew ? 'New product' : 'Untitled product')}
            {!isNew && <PublishBadge status={initial.status} />}
          </span>
        }
        description={isNew ? 'Fill in the details below. You can save a draft at any time.' : `Last updated ${fmtDateTime(initial.updatedAt)}`}
        actions={
          <>
            {!isNew && initial.status === 'published' && (
              <Button variant="outline" asChild>
                <Link to={`/products/${initial.slug}`} target="_blank">
                  <ExternalLink /> View on website
                </Link>
              </Button>
            )}
            {draft.status === 'draft' && (
              <Button onClick={() => save('published')} disabled={saving}>
                {saving ? <Loader2 className="animate-spin" /> : <Send />} Publish
              </Button>
            )}
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[180px_minmax(0,1fr)_300px]">
        <aside className="xl:sticky xl:top-20 xl:self-start">
          <SectionNav errors={errors} />
        </aside>

        <div className="min-w-0 space-y-6">
          <Section id="details" icon={Info} title="Details" description="Name, identifiers and the copy shown on the website.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Product name" htmlFor="name" required error={errors.name} className="sm:col-span-2">
                <Input id="name" value={draft.name} onChange={(e) => setName(e.target.value)} placeholder="e.g. 2×2 Edge Lit Panel" {...errorProps('name')} />
              </Field>
              <Field
                label="Slug"
                htmlFor="slug"
                required
                error={errors.slug}
                hint={
                  <>
                    /products/<span className="font-mono">{draft.slug || '…'}</span>
                    {slugTouched && isNew && (
                      <button type="button" className="ml-2 cursor-pointer text-amber-strong hover:underline" onClick={() => { setSlugTouched(false); patch({ slug: slugify(draft.name) }) }}>
                        Reset from name
                      </button>
                    )}
                  </>
                }
              >
                <Input
                  id="slug"
                  value={draft.slug}
                  onChange={(e) => {
                    setSlugTouched(true)
                    patch({ slug: slugify(e.target.value) })
                  }}
                  className="font-mono text-[13px]"
                  {...errorProps('slug')}
                />
              </Field>
              <Field label="SKU" htmlFor="sku" required error={errors.sku} hint="Unique stock-keeping code, e.g. LP-EL-22-36W">
                <Input id="sku" value={draft.sku} onChange={(e) => patch({ sku: e.target.value.toUpperCase() })} placeholder="LP-EL-22-36W" className="font-mono text-[13px] uppercase" {...errorProps('sku')} />
              </Field>
              <Field label="Category" htmlFor="category" required error={errors.categoryId} className="sm:col-span-2">
                <Select value={draft.categoryId} onValueChange={(categoryId) => patch({ categoryId })}>
                  <SelectTrigger id="category" {...errorProps('categoryId')}>
                    <SelectValue placeholder="Choose a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {parents.map((parent) => (
                      <SelectGroup key={parent.id}>
                        <SelectLabel>{parent.name}</SelectLabel>
                        {categories
                          .filter((c) => c.parentId === parent.id)
                          .map((c) => (
                            <SelectItem key={c.id} value={c.id} className="pl-5">
                              {c.name}
                            </SelectItem>
                          ))}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field
                label="Short description"
                htmlFor="short"
                required
                error={errors.shortDescription}
                count={draft.shortDescription.length}
                max={SHORT_DESC_MAX}
                hint="Shown on product cards and at the top of the product page."
                className="sm:col-span-2"
              >
                <Textarea id="short" value={draft.shortDescription} onChange={(e) => patch({ shortDescription: e.target.value })} className="min-h-20" {...errorProps('shortDescription')} />
              </Field>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="description">Full description</Label>
                <RichTextEditor id="description" value={draft.description} onChange={(description) => patch({ description })} placeholder="Benefits, construction, typical applications…" />
              </div>
            </div>
          </Section>

          <Section id="images" icon={ImageIcon} title="Images" description="Studio shots first, then installation photos.">
            <ImagesEditor images={draft.images} onChange={(images) => { patch({ images }); if (errors.images) setErrors((e) => ({ ...e, images: undefined })) }} error={errors.images} />
          </Section>

          <Section id="specs" icon={ListTree} title="Specifications" description="Grouped technical data shown as a table on the product page.">
            <SpecsEditor groups={draft.specGroups} onChange={(specGroups) => patch({ specGroups })} />
          </Section>

          <Section id="documents" icon={FileText} title="Documents" description="Datasheets, brochures and installation guides for download.">
            <DocumentsEditor docs={draft.documents} onChange={(documents) => patch({ documents })} />
          </Section>

          <Section id="applications" icon={Tags} title="Applications" description="Where this product is typically used. Shown as tags and used in search.">
            <TagsInput id="applications" value={draft.applications} onChange={(applications) => patch({ applications })} suggestions={applicationSuggestions} placeholder="e.g. Warehouses" />
          </Section>

          <Section id="related" icon={Link2} title="Related products" description="Cross-sell accessories or alternatives.">
            <RelatedEditor selfId={draft.id} ids={draft.relatedIds} onChange={(relatedIds) => patch({ relatedIds })} />
          </Section>

          <Section id="seo" icon={Globe} title="Search & sharing" description="How this page appears in Google and when shared.">
            <SeoEditor
              seo={draft.seo}
              onChange={(seo) => patch({ seo })}
              fallbackTitle={`${draft.name || 'Product name'} | Lumens LED`}
              fallbackDescription={draft.shortDescription || 'Short description will be used.'}
              slug={draft.slug}
            />
          </Section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
          <Card>
            <CardHeader>
              <CardTitle>Publishing</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="status">Status</Label>
                <Select value={draft.status} onValueChange={(v) => patch({ status: v as PublishStatus })}>
                  <SelectTrigger id="status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="draft">Draft: hidden from the website</SelectItem>
                    <SelectItem value="published">Published: visible on the website</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className={cn('flex items-start justify-between gap-3 rounded-lg border p-3 transition', draft.featured && 'border-primary/50 bg-primary/[0.06]')}>
                <div>
                  <Label htmlFor="featured">Featured product</Label>
                  <p className="mt-1 text-[12.5px] text-muted-foreground">Show in the home page carousel.</p>
                </div>
                <Switch id="featured" checked={draft.featured} onCheckedChange={(featured) => patch({ featured })} />
              </div>
              <Field label="Sort order" htmlFor="sort" hint="Lower numbers appear first.">
                <Input id="sort" type="number" min={0} value={draft.sortOrder} onChange={(e) => patch({ sortOrder: Number(e.target.value) || 0 })} className="w-28" />
              </Field>
              {draft.featured && draft.status !== 'published' && (
                <p className="rounded-lg bg-muted px-3 py-2 text-[12.5px] text-muted-foreground">Featured products only appear on the home page once published.</p>
              )}
            </CardContent>
          </Card>
          {!isNew && (
            <Card>
              <CardContent className="space-y-1.5 text-[12.5px] text-muted-foreground">
                <p>
                  Created <span className="text-foreground">{fmtDateTime(initial.createdAt)}</span>
                </p>
                <p>
                  Product ID <span className="font-mono text-foreground">{initial.id}</span>
                </p>
              </CardContent>
            </Card>
          )}
        </aside>
      </div>

      <SaveBar
        dirty={dirty}
        saving={saving}
        onSave={() => save()}
        onDiscard={() => {
          discard()
          setErrors({})
        }}
        saveLabel={draft.status === 'published' ? 'Save & publish' : 'Save draft'}
      />

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onOpenChange={(o) => !o && blocker.state === 'blocked' && blocker.reset()}
        title="Leave without saving?"
        description="You have unsaved changes to this product. They will be lost if you leave this page."
        confirmLabel="Discard changes"
        onConfirm={() => blocker.state === 'blocked' && blocker.proceed()}
      />
    </>
  )
}

export default function AdminProductEditPage() {
  const { id } = useParams()
  const isNew = !id
  const product = useDemoStore((s) => s.products.find((p) => p.id === id))
  const [blank] = useState(blankProduct)

  if (!isNew && !product) {
    return (
      <EmptyState
        icon={Boxes}
        title="Product not found"
        description="It may have been deleted."
        action={
          <Button asChild variant="outline">
            <Link to="/admin/products">Back to products</Link>
          </Button>
        }
      />
    )
  }
  // Keyed by id so moving between products (or new → saved) starts a fresh draft.
  return <ProductForm key={id ?? 'new'} initial={product ?? blank} isNew={isNew} />
}
