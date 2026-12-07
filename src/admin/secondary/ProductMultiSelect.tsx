import { useMemo, useState } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Img } from '@/components/Img'
import { cn } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'

/** Searchable multi-select of catalogue products, shown as removable rows. */
export function ProductMultiSelect({ id, value, onChange }: { id: string; value: string[]; onChange: (ids: string[]) => void }) {
  const products = useDemoStore((s) => s.products)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const matches = useMemo(() => {
    const term = q.trim().toLowerCase()
    return products.filter((p) => !term || p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term)).slice(0, 30)
  }, [products, q])
  const chosen = value.map((v) => products.find((p) => p.id === v)).filter((p) => !!p)
  const toggle = (pid: string) => onChange(value.includes(pid) ? value.filter((v) => v !== pid) : [...value, pid])

  return (
    <div className="space-y-2">
      {chosen.length > 0 && (
        <ul className="divide-y rounded-lg border">
          {chosen.map((p) => (
            <li key={p.id} className="flex items-center gap-3 px-3 py-2 text-[13px]">
              <Img mediaId={p.images[0]?.mediaId} width={96} className="size-8 shrink-0 rounded" />
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{p.name}</span>
                <span className="font-mono text-[11px] text-muted-foreground">{p.sku}</span>
              </span>
              <Button variant="ghost" size="icon-sm" onClick={() => toggle(p.id)} aria-label={`Remove ${p.name}`}>
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button id={id} variant="outline" size="sm">
            <Plus /> Add products
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-2">
          <Input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or SKU" aria-label="Search products" className="mb-2" />
          <ul className="max-h-64 overflow-y-auto" role="listbox" aria-multiselectable>
            {matches.map((p) => {
              const on = value.includes(p.id)
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={on}
                    onClick={() => toggle(p.id)}
                    className={cn('flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] hover:bg-accent', on && 'bg-primary/10')}
                  >
                    <span className={cn('flex size-4 shrink-0 items-center justify-center rounded border', on && 'border-primary bg-primary text-primary-foreground')}>
                      {on && <Check className="size-3" strokeWidth={3} />}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{p.name}</span>
                    <span className="font-mono text-[10.5px] text-muted-foreground">{p.sku}</span>
                  </button>
                </li>
              )
            })}
            {matches.length === 0 && <li className="px-2 py-4 text-center text-[13px] text-muted-foreground">No products match.</li>}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  )
}
