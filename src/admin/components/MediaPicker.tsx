import { useMemo, useState } from 'react'
import { Check, FileText, Upload } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Img } from '@/components/Img'
import type { MediaItem, MediaKind } from '@/data/types'
import { readImageFile } from '@/lib/media'
import { cn, uid } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { SearchInput } from './SearchInput'
import { useCurrentUser } from './hooks'

/** Media library chooser with inline upload. Returns the chosen media ids. */
export function MediaPicker({
  open,
  onOpenChange,
  kind = 'image',
  multiple = false,
  exclude = [],
  onPick,
  title,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  kind?: MediaKind
  multiple?: boolean
  exclude?: string[]
  onPick: (ids: string[]) => void
  title?: string
}) {
  const media = useDemoStore((s) => s.media)
  const upsert = useDemoStore((s) => s.upsert)
  const { user } = useCurrentUser()
  const [q, setQ] = useState('')
  const [selected, setSelected] = useState<string[]>([])

  const items = useMemo(
    () =>
      media.filter(
        (m) => m.kind === kind && !exclude.includes(m.id) && (m.name.toLowerCase().includes(q.toLowerCase()) || m.alt.toLowerCase().includes(q.toLowerCase())),
      ),
    [media, kind, exclude, q],
  )

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : multiple ? [...s, id] : [id]))

  const upload = async (files: FileList | null) => {
    if (!files?.length) return
    for (const file of Array.from(files)) {
      try {
        const isPdf = file.type === 'application/pdf'
        if (kind === 'pdf' && !isPdf) throw new Error('Please choose a PDF')
        const base = { id: uid('m'), name: file.name, alt: '', uploadedAt: new Date().toISOString(), uploadedBy: user.id }
        const item: MediaItem = isPdf
          ? { ...base, kind: 'pdf', url: `/docs/${file.name}`, size: file.size }
          : { ...base, kind: 'image', ...(await readImageFile(file)) }
        upsert('media', item)
        toggle(item.id)
        toast.success(`Uploaded ${file.name}`)
      } catch (err) {
        toast.error(`Could not upload ${file.name}`, { description: err instanceof Error ? err.message : undefined })
      }
    }
  }

  const close = (o: boolean) => {
    if (!o) setSelected([])
    onOpenChange(o)
  }

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title ?? (kind === 'pdf' ? 'Choose a document' : multiple ? 'Choose images' : 'Choose an image')}</DialogTitle>
          <DialogDescription>Pick from the media library or upload a new file.</DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchInput value={q} onChange={setQ} placeholder="Search files" className="flex-1" />
          <Button variant="outline" asChild>
            <label className="cursor-pointer">
              <Upload /> Upload
              <input type="file" className="sr-only" accept={kind === 'pdf' ? 'application/pdf' : 'image/*'} multiple onChange={(e) => upload(e.target.files)} />
            </label>
          </Button>
        </div>
        <div className="grid max-h-[50vh] grid-cols-2 gap-3 overflow-y-auto p-0.5 sm:grid-cols-4">
          {items.map((m) => {
            const on = selected.includes(m.id)
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => toggle(m.id)}
                aria-pressed={on}
                className={cn(
                  'group relative cursor-pointer overflow-hidden rounded-lg border text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  on && 'ring-2 ring-primary',
                )}
              >
                {m.kind === 'image' ? (
                  <Img mediaId={m.id} width={320} className="aspect-[4/3]" />
                ) : (
                  <div className="flex aspect-[4/3] items-center justify-center bg-muted">
                    <FileText className="size-8 text-destructive/70" />
                  </div>
                )}
                <p className="truncate px-2 py-1.5 text-[12px]">{m.name}</p>
                {on && (
                  <span className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                    <Check className="size-3.5" strokeWidth={3} />
                  </span>
                )}
              </button>
            )
          })}
          {items.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted-foreground">No files match “{q}”.</p>}
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => close(false)}>
            Cancel
          </Button>
          <Button
            disabled={!selected.length}
            onClick={() => {
              onPick(selected)
              close(false)
            }}
          >
            {multiple && selected.length > 1 ? `Add ${selected.length} files` : 'Select'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** Single-image slot with change/remove, used for cover, category and share images. */
export function ImageSlot({
  mediaId,
  onChange,
  aspect = 'aspect-video',
  label = 'Choose image',
}: {
  mediaId: string | null
  onChange: (id: string | null) => void
  aspect?: string
  label?: string
}) {
  const [open, setOpen] = useState(false)
  return (
    <div>
      {mediaId ? (
        <div className="group relative overflow-hidden rounded-lg border">
          <Img mediaId={mediaId} width={640} className={aspect} />
          <div className="absolute inset-x-0 bottom-0 flex gap-2 bg-gradient-to-t from-black/70 to-transparent p-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>
              Change
            </Button>
            <Button size="sm" variant="secondary" onClick={() => onChange(null)}>
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={cn(
            'flex w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-sm text-muted-foreground transition hover:border-primary hover:bg-primary/5 hover:text-foreground',
            aspect,
          )}
        >
          <Upload className="size-5" />
          {label}
        </button>
      )}
      <MediaPicker open={open} onOpenChange={setOpen} onPick={(ids) => onChange(ids[0] ?? null)} />
    </div>
  )
}
