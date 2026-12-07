import { useMemo, useState } from 'react'
import { rectSortingStrategy, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { ArrowDown, ArrowUp, FileText, ImagePlus, Link2, ListPlus, Plus, Search, Trash2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/input'
import { Img } from '@/components/Img'
import type { DocumentType, Product, ProductDocument, ProductImage, Seo, SpecGroup, SpecRow } from '@/data/types'
import { cn, fmtBytes, uid } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { Field } from '../components/Field'
import { ImageSlot, MediaPicker } from '../components/MediaPicker'
import { SortableItem, SortableList } from './Sortable'

/* ---------------------------------------------------------------- images */

type ImageWithId = ProductImage & { id: string }

export function ImagesEditor({ images, onChange, error }: { images: ProductImage[]; onChange: (next: ProductImage[]) => void; error?: string }) {
  const [picking, setPicking] = useState(false)
  // dnd-kit needs stable ids; media ids are unique within a product.
  const items: ImageWithId[] = images.map((i) => ({ ...i, id: i.mediaId }))
  const strip = (list: ImageWithId[]): ProductImage[] => list.map(({ mediaId, alt }) => ({ mediaId, alt }))
  const media = useDemoStore((s) => s.media)

  return (
    <div className="space-y-3">
      {images.length === 0 ? (
        <button
          type="button"
          onClick={() => setPicking(true)}
          className={cn(
            'flex w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-10 text-sm text-muted-foreground transition hover:border-primary hover:bg-primary/5',
            error && 'border-destructive/60',
          )}
        >
          <ImagePlus className="size-6" />
          Add images from the media library
        </button>
      ) : (
        <SortableList items={items} onReorder={(next) => onChange(strip(next))} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((img, i) => (
              <SortableItem
                key={img.id}
                id={img.id}
                label={`image ${i + 1}`}
                className="overflow-hidden rounded-xl border bg-card"
                handleClassName="absolute top-2 left-2 z-10 size-7 bg-card/90 shadow-sm backdrop-blur"
              >
                <div className="relative">
                  <Img mediaId={img.mediaId} width={480} className="aspect-[4/3]" />
                  {i === 0 && (
                    <span className="absolute bottom-2 left-2 rounded-md bg-ink/85 px-2 py-0.5 text-[11px] font-medium text-primary">Primary image</span>
                  )}
                  <button
                    type="button"
                    onClick={() => onChange(strip(items.filter((x) => x.id !== img.id)))}
                    className="absolute top-2 right-2 flex size-7 cursor-pointer items-center justify-center rounded-md bg-card/90 text-muted-foreground shadow-sm backdrop-blur transition hover:text-destructive focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                    aria-label={`Remove image ${i + 1}`}
                  >
                    <X className="size-4" />
                  </button>
                </div>
                <div className="p-2.5">
                  <Label htmlFor={`alt-${img.id}`} className="mb-1 text-[11.5px] font-normal text-muted-foreground">
                    Alt text
                  </Label>
                  <Input
                    id={`alt-${img.id}`}
                    value={img.alt}
                    onChange={(e) => onChange(strip(items.map((x) => (x.id === img.id ? { ...x, alt: e.target.value } : x))))}
                    placeholder={media.find((m) => m.id === img.mediaId)?.alt || 'Describe the image'}
                    className="h-8 text-[13px]"
                  />
                </div>
              </SortableItem>
            ))}
            <button
              type="button"
              onClick={() => setPicking(true)}
              className="flex min-h-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed text-sm text-muted-foreground transition hover:border-primary hover:bg-primary/5 hover:text-foreground"
            >
              <ImagePlus className="size-5" /> Add images
            </button>
          </div>
        </SortableList>
      )}
      {error ? <p className="text-[12.5px] text-destructive">{error}</p> : <p className="text-[12.5px] text-muted-foreground">Drag to reorder. The first image is used on product cards and for sharing.</p>}
      <MediaPicker
        open={picking}
        onOpenChange={setPicking}
        multiple
        exclude={images.map((i) => i.mediaId)}
        onPick={(ids) => onChange([...images, ...ids.map((mediaId) => ({ mediaId, alt: '' }))])}
      />
    </div>
  )
}

/* ---------------------------------------------------------------- specs */

const UNIT_HINTS = ['W', 'lm', 'lm/W', 'K', 'Ra', 'V', 'mm', 'kg', 'h', 'years', '°']

function SpecRowsEditor({ group, onChange }: { group: SpecGroup; onChange: (g: SpecGroup) => void }) {
  const setRow = (id: string, patch: Partial<SpecRow>) => onChange({ ...group, rows: group.rows.map((r) => (r.id === id ? { ...r, ...patch } : r)) })
  return (
    <SortableList items={group.rows} onReorder={(rows) => onChange({ ...group, rows })} strategy={verticalListSortingStrategy}>
      <div className="space-y-1.5">
        <div className="hidden grid-cols-[28px_1.3fr_1.3fr_0.6fr_32px] gap-2 px-0.5 text-[11.5px] font-medium text-muted-foreground sm:grid">
          <span />
          <span>Label</span>
          <span>Value</span>
          <span>Unit</span>
          <span />
        </div>
        {group.rows.map((row, i) => (
          <SortableItem
            key={row.id}
            id={row.id}
            label={row.label || `row ${i + 1}`}
            className="grid grid-cols-[28px_1fr_32px] items-center gap-2 rounded-lg bg-card sm:grid-cols-[28px_1.3fr_1.3fr_0.6fr_32px]"
            handleClassName="size-7"
          >
            <Input aria-label="Label" value={row.label} onChange={(e) => setRow(row.id, { label: e.target.value })} placeholder="e.g. Beam angle" className="h-8 text-[13px]" />
            <div className="col-span-2 col-start-2 row-start-2 grid grid-cols-[1.6fr_1fr] gap-2 sm:col-span-2 sm:col-start-auto sm:row-start-auto sm:grid-cols-[1.3fr_0.6fr]">
              <Input aria-label={`${row.label || 'Row'} value`} value={row.value} onChange={(e) => setRow(row.id, { value: e.target.value })} placeholder="Value" className="h-8 text-[13px]" />
              <Input
                aria-label={`${row.label || 'Row'} unit`}
                value={row.unit}
                list="spec-units"
                onChange={(e) => setRow(row.id, { unit: e.target.value })}
                placeholder="Unit"
                className="h-8 font-mono text-[12.5px]"
              />
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              className="col-start-3 row-start-1 text-muted-foreground hover:text-destructive sm:col-start-5 sm:row-start-1"
              aria-label={`Remove ${row.label || 'row'}`}
              onClick={() => onChange({ ...group, rows: group.rows.filter((r) => r.id !== row.id) })}
            >
              <Trash2 />
            </Button>
          </SortableItem>
        ))}
        {group.rows.length === 0 && <p className="py-3 text-center text-[13px] text-muted-foreground">No rows in this group yet.</p>}
      </div>
    </SortableList>
  )
}

export function SpecsEditor({ groups, onChange }: { groups: SpecGroup[]; onChange: (g: SpecGroup[]) => void }) {
  const setGroup = (g: SpecGroup) => onChange(groups.map((x) => (x.id === g.id ? g : x)))
  const move = (i: number, dir: -1 | 1) => {
    const next = [...groups]
    ;[next[i], next[i + dir]] = [next[i + dir], next[i]]
    onChange(next)
  }
  const addRow = (g: SpecGroup) => setGroup({ ...g, rows: [...g.rows, { id: uid('row'), label: '', value: '', unit: '' }] })

  return (
    <div className="space-y-4">
      <datalist id="spec-units">
        {UNIT_HINTS.map((u) => (
          <option key={u} value={u} />
        ))}
      </datalist>
      {groups.map((g, i) => (
        <div key={g.id} className="rounded-xl border bg-muted/25 p-3 sm:p-4">
          <div className="mb-3 flex items-center gap-2">
            <Input
              aria-label="Group name"
              value={g.name}
              onChange={(e) => setGroup({ ...g, name: e.target.value })}
              className="h-8 max-w-56 border-transparent bg-transparent px-1.5 text-[14px] font-semibold shadow-none hover:border-input focus-visible:bg-card"
            />
            <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">{g.rows.length}</span>
            <div className="ml-auto flex items-center gap-0.5">
              <Button variant="ghost" size="icon-sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move ${g.name} up`}>
                <ArrowUp />
              </Button>
              <Button variant="ghost" size="icon-sm" disabled={i === groups.length - 1} onClick={() => move(i, 1)} aria-label={`Move ${g.name} down`}>
                <ArrowDown />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground hover:text-destructive"
                onClick={() => onChange(groups.filter((x) => x.id !== g.id))}
                aria-label={`Remove ${g.name} group`}
              >
                <Trash2 />
              </Button>
            </div>
          </div>
          <SpecRowsEditor group={g} onChange={setGroup} />
          <Button variant="ghost" size="sm" className="mt-2 text-amber-strong hover:text-amber-strong" onClick={() => addRow(g)}>
            <Plus /> Add row
          </Button>
        </div>
      ))}
      <Button variant="outline" onClick={() => onChange([...groups, { id: uid('grp'), name: 'New group', rows: [{ id: uid('row'), label: '', value: '', unit: '' }] }])}>
        <ListPlus /> Add specification group
      </Button>
    </div>
  )
}

/* ------------------------------------------------------------- documents */

const DOC_TYPES: DocumentType[] = ['Datasheet', 'Brochure', 'Installation guide', 'Certificate', 'IES file']

export function DocumentsEditor({ docs, onChange }: { docs: ProductDocument[]; onChange: (d: ProductDocument[]) => void }) {
  const media = useDemoStore((s) => s.media)
  const [picking, setPicking] = useState(false)
  const setDoc = (id: string, patch: Partial<ProductDocument>) => onChange(docs.map((d) => (d.id === id ? { ...d, ...patch } : d)))
  return (
    <div className="space-y-2">
      {docs.map((d) => {
        const file = media.find((m) => m.id === d.mediaId)
        return (
          <div key={d.id} className="flex flex-col gap-2 rounded-lg border p-2.5 sm:flex-row sm:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
                <FileText className="size-4" />
              </span>
              <div className="min-w-0 flex-1">
                <Input aria-label="Document title" value={d.title} onChange={(e) => setDoc(d.id, { title: e.target.value })} className="h-8 text-[13px]" />
                <p className="mt-1 truncate font-mono text-[11px] text-muted-foreground">
                  {file?.name ?? 'Missing file'} {file && `· ${fmtBytes(file.size)}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Select value={d.type} onValueChange={(v) => setDoc(d.id, { type: v as DocumentType })}>
                <SelectTrigger className="h-8 w-44 text-[13px]" aria-label="Document type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DOC_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-destructive" onClick={() => onChange(docs.filter((x) => x.id !== d.id))} aria-label={`Remove ${d.title}`}>
                <Trash2 />
              </Button>
            </div>
          </div>
        )
      })}
      {docs.length === 0 && <p className="rounded-lg border border-dashed py-6 text-center text-[13px] text-muted-foreground">No documents attached. Datasheets help specifiers shortlist this product.</p>}
      <Button variant="outline" size="sm" onClick={() => setPicking(true)}>
        <Plus /> Attach PDF
      </Button>
      <MediaPicker
        open={picking}
        onOpenChange={setPicking}
        kind="pdf"
        multiple
        exclude={docs.map((d) => d.mediaId)}
        onPick={(ids) =>
          onChange([
            ...docs,
            ...ids.map((mediaId) => ({
              id: uid('doc'),
              mediaId,
              type: 'Datasheet' as const,
              title: (media.find((m) => m.id === mediaId)?.name ?? 'Document').replace(/\.pdf$/i, '').replace(/[-_]/g, ' '),
            })),
          ])
        }
      />
    </div>
  )
}

/* -------------------------------------------------------------- related */

export function RelatedEditor({ selfId, ids, onChange }: { selfId: string; ids: string[]; onChange: (ids: string[]) => void }) {
  const products = useDemoStore((s) => s.products)
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const options = useMemo(
    () =>
      products
        .filter((p) => p.id !== selfId && !ids.includes(p.id))
        .filter((p) => !q || `${p.name} ${p.sku}`.toLowerCase().includes(q.toLowerCase()))
        .slice(0, 8),
    [products, selfId, ids, q],
  )
  const selected = ids.map((id) => products.find((p) => p.id === id)).filter((p): p is Product => !!p)

  return (
    <div className="space-y-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="w-full justify-start text-muted-foreground sm:w-80">
            <Search /> Search products to add…
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-[min(22rem,calc(100vw-2rem))] p-0">
          <div className="border-b p-2">
            <Input autoFocus aria-label="Search products" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name or SKU" className="h-8" />
          </div>
          <ul className="max-h-72 overflow-y-auto p-1" role="listbox" aria-label="Products">
            {options.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  role="option"
                  aria-selected={false}
                  onClick={() => {
                    onChange([...ids, p.id])
                    setQ('')
                  }}
                  className="flex w-full cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] outline-none hover:bg-accent focus-visible:bg-accent"
                >
                  <Img mediaId={p.images[0]?.mediaId} width={80} className="size-8 shrink-0 rounded" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{p.name}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">{p.sku}</span>
                  </span>
                  <Plus className="size-4 text-muted-foreground" />
                </button>
              </li>
            ))}
            {options.length === 0 && <li className="px-2 py-6 text-center text-[13px] text-muted-foreground">No matching products</li>}
          </ul>
        </PopoverContent>
      </Popover>
      {selected.length > 0 ? (
        <ul className="grid gap-2 sm:grid-cols-2">
          {selected.map((p) => (
            <li key={p.id} className="flex items-center gap-2.5 rounded-lg border p-2">
              <Img mediaId={p.images[0]?.mediaId} width={80} className="size-9 shrink-0 rounded-md" />
              <div className="min-w-0 flex-1 text-[13px]">
                <p className="truncate font-medium">{p.name}</p>
                <p className="font-mono text-[11px] text-muted-foreground">{p.sku}</p>
              </div>
              <Button variant="ghost" size="icon-sm" onClick={() => onChange(ids.filter((x) => x !== p.id))} aria-label={`Remove ${p.name}`}>
                <X />
              </Button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="flex items-center gap-2 text-[13px] text-muted-foreground">
          <Link2 className="size-4" /> No related products. They appear under “You may also need” on the product page.
        </p>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ seo */

export const META_TITLE_MAX = 60
export const META_DESC_MAX = 160

export function SeoEditor({ seo, onChange, fallbackTitle, fallbackDescription, slug }: { seo: Seo; onChange: (s: Seo) => void; fallbackTitle: string; fallbackDescription: string; slug: string }) {
  const title = seo.metaTitle || fallbackTitle
  const description = seo.metaDescription || fallbackDescription
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)]">
      <div className="space-y-4">
        <Field label="Meta title" htmlFor="meta-title" count={seo.metaTitle.length} max={META_TITLE_MAX} hint="Leave blank to use the product name.">
          <Input id="meta-title" value={seo.metaTitle} onChange={(e) => onChange({ ...seo, metaTitle: e.target.value })} placeholder={fallbackTitle} />
        </Field>
        <Field label="Meta description" htmlFor="meta-desc" count={seo.metaDescription.length} max={META_DESC_MAX} hint="Shown under the title in search results.">
          <Textarea id="meta-desc" value={seo.metaDescription} onChange={(e) => onChange({ ...seo, metaDescription: e.target.value })} placeholder={fallbackDescription} className="min-h-20" />
        </Field>
        <div className="flex items-start justify-between gap-4 rounded-lg border p-3">
          <div>
            <Label htmlFor="noindex">Hide from search engines</Label>
            <p className="mt-1 text-[12.5px] text-muted-foreground">Adds a noindex tag. The page stays visible to visitors with the link.</p>
          </div>
          <Switch id="noindex" checked={seo.noIndex} onCheckedChange={(noIndex) => onChange({ ...seo, noIndex })} />
        </div>
      </div>
      <div className="space-y-4">
        <div>
          <p className="mb-1.5 text-sm font-medium">Sharing image</p>
          <ImageSlot mediaId={seo.shareImageId} onChange={(shareImageId) => onChange({ ...seo, shareImageId })} aspect="aspect-[1.91/1]" label="Use primary image (default)" />
        </div>
        <div className={cn('rounded-lg border bg-card p-3.5', seo.noIndex && 'opacity-50')} aria-label="Search result preview">
          <p className="mb-2 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Search preview</p>
          <p className="truncate text-[12px] text-muted-foreground">lumensled.example › products › {slug || 'product'}</p>
          <p className="mt-0.5 line-clamp-1 text-[16px] text-[#1a0dab] dark:text-[#8ab4f8]">{title}</p>
          <p className="mt-0.5 line-clamp-2 text-[12.5px] text-muted-foreground">{description}</p>
        </div>
      </div>
    </div>
  )
}
