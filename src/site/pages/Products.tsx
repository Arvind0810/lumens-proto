import { useMemo } from 'react'
import { useSearchParams } from 'react-router'
import { PackageSearch, Search, X } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { ProductCard } from '../components/ProductCard'
import { QuoteBand } from '../components/QuoteBand'
import { Container, PageHero } from '../components/Section'
import { useCategoryMaps, useDocTitle, usePublishedProducts } from '../components/hooks'

export default function ProductsPage() {
  useDocTitle('Products')
  const [params, setParams] = useSearchParams()
  const categorySlug = params.get('category') ?? ''
  const q = params.get('q') ?? ''
  const products = usePublishedProducts()
  const { parents, childrenOf, byId, categories } = useCategoryMaps()

  const selected = categories.find((c) => c.slug === categorySlug)
  const update = (next: { category?: string; q?: string }) => {
    const p = new URLSearchParams(params)
    for (const [k, v] of Object.entries(next)) {
      if (v) p.set(k, v)
      else p.delete(k)
    }
    setParams(p, { replace: true })
  }

  const countIn = (catId: string) => products.filter((p) => p.categoryId === catId || byId.get(p.categoryId)?.parentId === catId).length

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return products.filter((p) => {
      if (selected) {
        const inCat = p.categoryId === selected.id || byId.get(p.categoryId)?.parentId === selected.id
        if (!inCat) return false
      }
      if (!term) return true
      return (
        p.name.toLowerCase().includes(term) ||
        p.sku.toLowerCase().includes(term) ||
        p.applications.some((a) => a.toLowerCase().includes(term)) ||
        p.shortDescription.toLowerCase().includes(term)
      )
    })
  }, [products, selected, q, byId])

  const activeParentId = selected ? (selected.parentId ?? selected.id) : null

  return (
    <>
      <PageHero
        eyebrow="Product catalogue"
        title={selected ? selected.name : 'LED luminaires for every application'}
        description={selected?.description ?? 'Panels, downlights, high bays, floodlights, street lights and strips. Every product is BIS-registered with full photometric data.'}
        mediaId={selected ? (byId.get(activeParentId ?? '')?.imageId ?? 'm-office-open') : 'm-warehouse-floor'}
      />

      <Container className="py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[240px_1fr]">
          {/* Desktop category sidebar */}
          <aside className="hidden lg:block" aria-label="Categories">
            <div className="sticky top-24 space-y-1">
              <CategoryButton active={!selected} onClick={() => update({ category: '' })} label="All products" count={products.length} />
              {parents.map((c) => (
                <div key={c.id}>
                  <CategoryButton active={selected?.id === c.id} onClick={() => update({ category: c.slug })} label={c.name} count={countIn(c.id)} />
                  {activeParentId === c.id && (
                    <div className="mt-1 mb-2 ml-3 space-y-0.5 border-l pl-2">
                      {childrenOf(c.id).map((child) => (
                        <CategoryButton key={child.id} sub active={selected?.id === child.id} onClick={() => update({ category: child.slug })} label={child.name} count={countIn(child.id)} />
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </aside>

          <div className="min-w-0">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative w-full sm:max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="Search products"
                  placeholder="Search by name, SKU or application"
                  value={q}
                  onChange={(e) => update({ q: e.target.value })}
                  className="h-11 rounded-full bg-card pr-10 pl-10"
                />
                {q && (
                  <button type="button" onClick={() => update({ q: '' })} aria-label="Clear search" className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-muted-foreground hover:text-foreground">
                    <X className="size-4" />
                  </button>
                )}
              </div>
              <p className="text-[14px] text-muted-foreground" aria-live="polite">
                <span className="font-semibold text-ink tabular-nums">{filtered.length}</span> {filtered.length === 1 ? 'product' : 'products'}
              </p>
            </div>

            {/* Mobile / tablet category chips */}
            <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 lg:hidden" role="group" aria-label="Filter by category">
              <Chip active={!selected} onClick={() => update({ category: '' })}>
                All
              </Chip>
              {parents.map((c) => (
                <Chip key={c.id} active={activeParentId === c.id} onClick={() => update({ category: c.slug })}>
                  {c.name}
                </Chip>
              ))}
            </div>
            {activeParentId && (
              <div className="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 lg:hidden" role="group" aria-label="Filter by range">
                {childrenOf(activeParentId).map((child) => (
                  <Chip key={child.id} small active={selected?.id === child.id} onClick={() => update({ category: child.slug })}>
                    {child.name}
                  </Chip>
                ))}
              </div>
            )}

            {filtered.length ? (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((p, i) => (
                  <Reveal key={p.id} delay={(i % 3) * 60}>
                    <ProductCard product={p} categoryName={byId.get(p.categoryId)?.name} className="h-full" />
                  </Reveal>
                ))}
              </div>
            ) : (
              <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed bg-card px-6 py-16 text-center">
                <PackageSearch className="size-10 text-amber-strong" />
                <h2 className="mt-4 text-lg font-semibold">No products match your search</h2>
                <p className="mt-1 max-w-sm text-sm text-muted-foreground">Try a different term, or clear the filters to see the full range. Our team can also suggest an equivalent.</p>
                <Button variant="outline" className="mt-5" onClick={() => setParams({}, { replace: true })}>
                  Clear filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </Container>
      <QuoteBand />
    </>
  )
}

function CategoryButton({ active, onClick, label, count, sub }: { active: boolean; onClick: () => void; label: string; count: number; sub?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'flex w-full cursor-pointer items-center justify-between rounded-lg px-3 text-left transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        sub ? 'py-1.5 text-[13.5px]' : 'py-2 text-[14.5px] font-medium',
        active ? 'bg-ink text-paper' : 'text-ink/75 hover:bg-black/5 hover:text-ink',
      )}
    >
      <span>{label}</span>
      <span className={cn('font-mono text-[12px] tabular-nums', active ? 'text-primary' : 'text-muted-foreground')}>{count}</span>
    </button>
  )
}

function Chip({ active, onClick, children, small }: { active: boolean; onClick: () => void; children: React.ReactNode; small?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        'shrink-0 cursor-pointer rounded-full border whitespace-nowrap transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        small ? 'px-3 py-1 text-[12.5px]' : 'px-4 py-1.5 text-[13.5px] font-medium',
        active ? 'border-ink bg-ink text-paper' : 'bg-card text-ink/75 hover:border-ink/30',
      )}
    >
      {children}
    </button>
  )
}
