import { useMemo, useState, type DragEvent } from 'react'
import { Link } from 'react-router'
import { Copy, FileText, ImageIcon, Loader2, Trash2, Upload, UploadCloud } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { Img } from '@/components/Img'
import type { MediaItem } from '@/data/types'
import { readImageFile, resolveMediaUrl } from '@/lib/media'
import { cn, fmtBytes, fmtDate, uid } from '@/lib/utils'
import { findMediaUsage, useDemoStore, type MediaUse } from '@/store/demo-store'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Field } from '../components/Field'
import { useCurrentUser, useUserLookup } from '../components/hooks'
import { CardsSkeleton, useFakeLoading } from '../components/loading'
import { PageHeader } from '../components/PageHeader'
import { SearchInput } from '../components/SearchInput'
import { FilterSelect } from '../secondary/kit'

type KindFilter = 'all' | 'image' | 'pdf'

const USE_LINKS: Record<MediaUse['kind'], (id: string) => string> = {
  product: (id) => `/admin/products/${id}`,
  category: () => '/admin/categories',
  blog: (id) => `/admin/blogs/${id}`,
  project: (id) => `/admin/projects/${id}`,
  facility: () => '/admin/facilities',
}

export default function AdminMediaPage() {
  const media = useDemoStore((s) => s.media)
  const upsert = useDemoStore((s) => s.upsert)
  const log = useDemoStore((s) => s.log)
  const { user } = useCurrentUser()
  const loading = useFakeLoading()
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<KindFilter>('all')
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return media
      .filter((m) => kind === 'all' || m.kind === kind)
      .filter((m) => !term || m.name.toLowerCase().includes(term) || m.alt.toLowerCase().includes(term))
      .sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt))
  }, [media, q, kind])

  const upload = async (files: FileList | File[] | null) => {
    const list = Array.from(files ?? [])
    if (!list.length) return
    setUploading(list.length)
    let ok = 0
    for (const file of list) {
      try {
        const base = { id: uid('m'), name: file.name, alt: '', uploadedAt: new Date().toISOString(), uploadedBy: user.id }
        let item: MediaItem
        if (file.type === 'application/pdf') item = { ...base, kind: 'pdf', url: `/docs/${file.name}`, size: file.size }
        else if (file.type.startsWith('image/')) item = { ...base, kind: 'image', ...(await readImageFile(file)) }
        else throw new Error('Only images and PDFs are supported')
        upsert('media', item)
        ok += 1
      } catch (err) {
        toast.error(`Could not upload ${file.name}`, { description: err instanceof Error ? err.message : undefined })
      }
    }
    setUploading(0)
    if (ok) {
      log('uploaded', `${ok} file${ok > 1 ? 's' : ''} to Media`, '/admin/media')
      toast.success(`Uploaded ${ok} file${ok > 1 ? 's' : ''}`)
    }
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    upload(e.dataTransfer.files)
  }

  const selected = media.find((m) => m.id === selectedId) ?? null

  return (
    <>
      <PageHeader
        title="Media library"
        description="Images and documents used across products, posts and pages."
        actions={
          <Button asChild>
            <label className="cursor-pointer">
              <Upload /> Upload files
              <input type="file" multiple accept="image/*,application/pdf" className="sr-only" onChange={(e) => upload(e.target.files)} />
            </label>
          </Button>
        }
      />

      <label
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={cn(
          'mb-5 flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-card px-6 py-8 text-center transition focus-within:ring-[3px] focus-within:ring-ring/40',
          dragging ? 'border-primary bg-primary/8' : 'hover:border-primary/60',
        )}
      >
        {uploading ? <Loader2 className="size-7 animate-spin text-amber-strong" /> : <UploadCloud className={cn('size-7', dragging ? 'text-amber-strong' : 'text-muted-foreground')} />}
        <p className="text-sm font-medium">{uploading ? `Uploading ${uploading} file${uploading > 1 ? 's' : ''}…` : 'Drop images or PDFs here, or click to browse'}</p>
        <p className="text-[12.5px] text-muted-foreground">JPG, PNG, WebP or PDF. Images are optimised automatically.</p>
        <input type="file" multiple accept="image/*,application/pdf" className="sr-only" onChange={(e) => upload(e.target.files)} />
      </label>

      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput value={q} onChange={setQ} placeholder="Search by file name or alt text" className="flex-1" label="Search media" />
        <FilterSelect
          label="Filter by type"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'all', label: 'All files' },
            { value: 'image', label: 'Images' },
            { value: 'pdf', label: 'PDFs' },
          ]}
        />
        <p className="text-[13px] whitespace-nowrap text-muted-foreground tabular-nums sm:ml-2">{filtered.length} files</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          <CardsSkeleton count={10} className="aspect-[4/3.6]" />
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <EmptyState
            icon={ImageIcon}
            title="No files found"
            description={q ? `Nothing matches “${q}”.` : 'Upload images and datasheets to use them on the website.'}
            action={
              q ? (
                <Button variant="outline" onClick={() => setQ('')}>
                  Clear search
                </Button>
              ) : undefined
            }
          />
        </Card>
      ) : (
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filtered.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => setSelectedId(m.id)}
                className="group w-full cursor-pointer overflow-hidden rounded-xl border bg-card text-left transition outline-none hover:border-primary/60 hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/50"
              >
                {m.kind === 'image' ? (
                  <Img mediaId={m.id} width={400} className="aspect-[4/3]" imgClassName="transition duration-500 group-hover:scale-[1.03]" />
                ) : (
                  <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 bg-muted">
                    <FileText className="size-9 text-destructive/70" />
                    <span className="rounded bg-destructive/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-destructive">PDF</span>
                  </div>
                )}
                <div className="px-3 py-2">
                  <p className="truncate text-[13px] font-medium">{m.name}</p>
                  <p className="text-[11.5px] text-muted-foreground">
                    {fmtBytes(m.size)}
                    {m.width ? ` · ${m.width}×${m.height}` : ''}
                  </p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}

      <MediaDrawer item={selected} onClose={() => setSelectedId(null)} />
    </>
  )
}

function MediaDrawer({ item, onClose }: { item: MediaItem | null; onClose: () => void }) {
  return (
    <Sheet open={!!item} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="sm:max-w-md">{item && <MediaDetail key={item.id} item={item} onClose={onClose} />}</SheetContent>
    </Sheet>
  )
}

function MediaDetail({ item, onClose }: { item: MediaItem; onClose: () => void }) {
  const state = useDemoStore()
  const users = useUserLookup()
  const [alt, setAlt] = useState(item.alt)
  const [confirm, setConfirm] = useState(false)
  const [blocked, setBlocked] = useState<string | null>(null)
  const usage = findMediaUsage(state, item)
  const url = item.url.startsWith('data:') || item.url.startsWith('art:') ? `${window.location.origin}/media/${item.name}` : new URL(resolveMediaUrl(item.url), window.location.origin).href

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      toast.success('URL copied to clipboard')
    } catch {
      toast.error('Could not copy', { description: 'Your browser blocked clipboard access.' })
    }
  }

  const askDelete = () => {
    if (usage.length) {
      const first = usage[0]
      const msg = `This file is used by ${first.kind} '${first.label}'. Remove it there first.`
      setBlocked(msg)
      toast.error(msg, { id: 'media-in-use' })
      return
    }
    setConfirm(true)
  }

  return (
    <>
      <div className="border-b px-5 py-4 pr-12">
        <SheetTitle className="truncate text-base font-semibold">{item.name}</SheetTitle>
        <SheetDescription className="text-[12.5px]">{item.kind === 'image' ? 'Image' : 'PDF document'}</SheetDescription>
      </div>
      <div className="flex-1 space-y-5 overflow-y-auto p-5">
        {item.kind === 'image' ? (
          <Img mediaId={item.id} width={800} className="aspect-[4/3] rounded-lg border" />
        ) : (
          <div className="flex aspect-[4/3] flex-col items-center justify-center gap-2 rounded-lg border bg-muted">
            <FileText className="size-12 text-destructive/70" />
            <span className="text-[13px] text-muted-foreground">PDF preview not available in the demo</span>
          </div>
        )}

        {item.kind === 'image' && (
          <Field label="Alt text" htmlFor="alt" hint="Describe the image for screen readers and search engines.">
            <div className="flex gap-2">
              <Input id="alt" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="e.g. Warehouse aisle lit by high bays" />
              <Button
                variant="outline"
                disabled={alt === item.alt}
                onClick={() => {
                  state.upsert('media', { ...item, alt: alt.trim() })
                  toast.success('Alt text saved')
                }}
              >
                Save
              </Button>
            </div>
          </Field>
        )}

        <dl className="grid grid-cols-[110px_1fr] gap-y-2 text-[13px]">
          <dt className="text-muted-foreground">File size</dt>
          <dd>{fmtBytes(item.size)}</dd>
          {item.width && (
            <>
              <dt className="text-muted-foreground">Dimensions</dt>
              <dd className="tabular-nums">
                {item.width} × {item.height} px
              </dd>
            </>
          )}
          <dt className="text-muted-foreground">Uploaded</dt>
          <dd>
            {fmtDate(item.uploadedAt)} by {users.get(item.uploadedBy)?.name ?? 'Unknown'}
          </dd>
        </dl>

        <div className="space-y-1.5">
          <p className="text-sm font-medium">File URL</p>
          <div className="flex gap-2">
            <Input readOnly value={url} aria-label="File URL" className="font-mono text-[12px]" onFocus={(e) => e.currentTarget.select()} />
            <Button variant="outline" size="icon" onClick={copy} aria-label="Copy URL">
              <Copy />
            </Button>
          </div>
        </div>

        <div>
          <p className="mb-2 text-sm font-medium">Used in</p>
          {usage.length ? (
            <ul className="divide-y rounded-lg border text-[13px]">
              {usage.map((u) => (
                <li key={`${u.kind}-${u.id}`} className="flex items-center justify-between gap-2 px-3 py-2">
                  <Link to={USE_LINKS[u.kind](u.id)} onClick={onClose} className="truncate hover:text-amber-strong">
                    {u.label}
                  </Link>
                  <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[11px] text-muted-foreground capitalize">{u.kind}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-[13px] text-muted-foreground">Not used anywhere yet.</p>
          )}
        </div>
      </div>
      <div className="space-y-3 border-t p-4">
        {blocked && (
          <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/8 px-3 py-2 text-[12.5px] text-destructive">
            {blocked}
          </p>
        )}
        <Button variant="outline" className="w-full border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={askDelete}>
          <Trash2 /> Delete file
        </Button>
      </div>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Delete this file?"
        description={`“${item.name}” will be permanently removed from the media library.`}
        onConfirm={() => {
          state.remove('media', item.id)
          state.log('deleted', item.name, '/admin/media')
          toast.success('File deleted')
          onClose()
        }}
      />
    </>
  )
}
