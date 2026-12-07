import { useState } from 'react'
import { ArrowLeft, ArrowRight, ImagePlus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Img } from '@/components/Img'
import { MediaPicker } from '../components/MediaPicker'

/** Ordered gallery of media ids with add / remove / move. First image is the cover. */
export function ImageList({ value, onChange }: { value: string[]; onChange: (ids: string[]) => void }) {
  const [open, setOpen] = useState(false)
  const move = (i: number, dir: -1 | 1) => {
    const next = [...value]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }
  return (
    <div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((mid, i) => (
          <li key={mid} className="group relative overflow-hidden rounded-lg border">
            <Img mediaId={mid} width={400} className="aspect-[4/3]" />
            {i === 0 && <span className="absolute top-2 left-2 rounded bg-primary px-1.5 py-0.5 text-[10.5px] font-semibold text-primary-foreground">Cover</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-black/70 to-transparent p-1.5">
              <div className="flex gap-1">
                <Button size="icon-sm" variant="secondary" className="size-7" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move left">
                  <ArrowLeft />
                </Button>
                <Button size="icon-sm" variant="secondary" className="size-7" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move right">
                  <ArrowRight />
                </Button>
              </div>
              <Button size="icon-sm" variant="secondary" className="size-7" onClick={() => onChange(value.filter((v) => v !== mid))} aria-label="Remove image">
                <X />
              </Button>
            </div>
          </li>
        ))}
        <li>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex aspect-[4/3] w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed text-[13px] text-muted-foreground transition hover:border-primary hover:bg-primary/5 hover:text-foreground"
          >
            <ImagePlus className="size-5" /> Add images
          </button>
        </li>
      </ul>
      <MediaPicker open={open} onOpenChange={setOpen} multiple exclude={value} onPick={(ids) => onChange([...value, ...ids])} />
    </div>
  )
}
