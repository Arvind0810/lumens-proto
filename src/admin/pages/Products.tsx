import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Boxes, Copy, ExternalLink, Eye, EyeOff, MoreHorizontal, Pencil, Plus, Star, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Select, SelectContent, SelectItem, SelectLabel, SelectGroup, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tooltip } from '@/components/ui/tooltip'
import { Img } from '@/components/Img'
import type { Product } from '@/data/types'
import { cn, fmtDate, uid } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { Pagination, usePaged } from '../components/Pagination'
import { SearchInput } from '../components/SearchInput'
import { PublishBadge } from '../components/status'
import { TableSkeleton, useFakeLoading } from '../components/loading'

const PAGE_SIZE = 10
const ALL = 'all'

export default function AdminProductsPage() {
  const loading = useFakeLoading()
  const navigate = useNavigate()
  const products = useDemoStore((s) => s.products)
  const categories = useDemoStore((s) => s.categories)
  const upsert = useDemoStore((s) => s.upsert)
  const remove = useDemoStore((s) => s.remove)
  const log = useDemoStore((s) => s.log)

  const [q, setQ] = useState('')
  const [category, setCategory] = useState(ALL)
  const [status, setStatus] = useState(ALL)
  const [featuredOnly, setFeaturedOnly] = useState(false)
  const [page, setPage] = useState(1)
  const [toDelete, setToDelete] = useState<Product | null>(null)

  const parents = categories.filter((c) => !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder)
  const catById = useMemo(() => new Map(categories.map((c) => [c.id, c])), [categories])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return products
      .filter((p) => !needle || p.name.toLowerCase().includes(needle) || p.sku.toLowerCase().includes(needle))
      .filter((p) => category === ALL || p.categoryId === category || catById.get(p.categoryId)?.parentId === category)
      .filter((p) => status === ALL || p.status === status)
      .filter((p) => !featuredOnly || p.featured)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [products, q, category, status, featuredOnly, catById])

  const { pageItems, pageCount, current } = usePaged(filtered, page, PAGE_SIZE)
  const resetPage = <T,>(fn: (v: T) => void) => (v: T) => {
    fn(v)
    setPage(1)
  }

  const save = (p: Product, message: string, verb?: string) => {
    upsert('products', { ...p, updatedAt: new Date().toISOString() })
    if (verb) log(verb, p.name, `/admin/products/${p.id}`)
    toast.success(message)
  }

  const toggleFeatured = (p: Product) =>
    save({ ...p, featured: !p.featured }, p.featured ? `${p.name} removed from featured` : `${p.name} is now featured`, p.featured ? undefined : 'marked as featured')

  const togglePublish = (p: Product) =>
    save(
      { ...p, status: p.status === 'published' ? 'draft' : 'published' },
      p.status === 'published' ? `${p.name} moved to drafts` : `${p.name} published`,
      p.status === 'published' ? 'unpublished' : 'published',
    )

  const duplicate = (p: Product) => {
    const copy: Product = {
      ...structuredClone(p),
      id: uid('p'),
      name: `${p.name} (copy)`,
      slug: `${p.slug}-copy`,
      sku: `${p.sku}-COPY`,
      status: 'draft',
      featured: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    upsert('products', copy)
    toast.success('Draft copy created', { action: { label: 'Open', onClick: () => navigate(`/admin/products/${copy.id}`) } })
  }

  const hasFilters = q || category !== ALL || status !== ALL || featuredOnly

  return (
    <>
      <PageHeader
        title="Products"
        description={`${products.length} products in the catalogue · ${products.filter((p) => p.status === 'published').length} published`}
        actions={
          <Button asChild>
            <Link to="/admin/products/new">
              <Plus /> New product
            </Link>
          </Button>
        }
      />
      <Card className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b p-3 md:flex-row md:items-center">
          <SearchInput value={q} onChange={resetPage(setQ)} placeholder="Search by name or SKU" className="md:max-w-xs md:flex-1" />
          <div className="grid grid-cols-2 gap-2 md:ml-auto md:flex md:items-center">
            <Select value={category} onValueChange={resetPage(setCategory)}>
              <SelectTrigger className="md:w-48" aria-label="Category">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All categories</SelectItem>
                {parents.map((parent) => (
                  <SelectGroup key={parent.id}>
                    <SelectLabel>{parent.name}</SelectLabel>
                    <SelectItem value={parent.id}>All {parent.name.toLowerCase()}</SelectItem>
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
            <Select value={status} onValueChange={resetPage(setStatus)}>
              <SelectTrigger className="md:w-36" aria-label="Status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All statuses</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              aria-pressed={featuredOnly}
              onClick={() => resetPage(setFeaturedOnly)(!featuredOnly)}
              className={cn('col-span-2 md:col-span-1', featuredOnly && 'border-primary/60 bg-primary/10')}
            >
              <Star className={cn(featuredOnly && 'fill-primary text-primary')} /> Featured
            </Button>
          </div>
        </div>

        {loading ? (
          <TableSkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Boxes}
            title={hasFilters ? 'No products match your filters' : 'No products yet'}
            description={hasFilters ? 'Try another category or clear the search.' : 'Add your first product to start building the catalogue.'}
            action={
              hasFilters ? (
                <Button
                  variant="outline"
                  onClick={() => {
                    setQ('')
                    setCategory(ALL)
                    setStatus(ALL)
                    setFeaturedOnly(false)
                  }}
                >
                  Clear filters
                </Button>
              ) : (
                <Button asChild>
                  <Link to="/admin/products/new">
                    <Plus /> New product
                  </Link>
                </Button>
              )
            }
          />
        ) : (
          <>
            <Table className="text-[13px]">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="w-14" />
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-center">Featured</TableHead>
                  <TableHead>Updated</TableHead>
                  <TableHead className="w-12">
                    <span className="sr-only">Actions</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageItems.map((p) => {
                  const cat = catById.get(p.categoryId)
                  const parent = cat?.parentId ? catById.get(cat.parentId) : undefined
                  return (
                    <TableRow key={p.id} className="cursor-pointer" onClick={() => navigate(`/admin/products/${p.id}`)}>
                      <TableCell className="py-2">
                        <Img mediaId={p.images[0]?.mediaId} width={120} className="size-10 rounded-lg border" />
                      </TableCell>
                      <TableCell className="max-w-64">
                        <Link
                          to={`/admin/products/${p.id}`}
                          onClick={(e) => e.stopPropagation()}
                          className="block truncate font-medium hover:text-amber-strong"
                        >
                          {p.name}
                        </Link>
                        <p className="font-mono text-[11.5px] text-muted-foreground">{p.sku}</p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <p>{cat?.name ?? '—'}</p>
                        {parent && <p className="text-[11.5px] text-muted-foreground">{parent.name}</p>}
                      </TableCell>
                      <TableCell>
                        <PublishBadge status={p.status} />
                      </TableCell>
                      <TableCell className="text-center">
                        <Tooltip content={p.featured ? 'Remove from featured' : 'Feature on home page'}>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation()
                              toggleFeatured(p)
                            }}
                            aria-pressed={p.featured}
                            aria-label={p.featured ? `Unfeature ${p.name}` : `Feature ${p.name}`}
                            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md transition hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                          >
                            <Star className={cn('size-4', p.featured ? 'fill-primary text-primary drop-shadow-[0_0_6px_var(--primary)]' : 'text-muted-foreground/50')} />
                          </button>
                        </Tooltip>
                      </TableCell>
                      <TableCell className="whitespace-nowrap text-muted-foreground">{fmtDate(p.updatedAt)}</TableCell>
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${p.name}`}>
                              <MoreHorizontal />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onSelect={() => navigate(`/admin/products/${p.id}`)}>
                              <Pencil /> Edit
                            </DropdownMenuItem>
                            {p.status === 'published' && (
                              <DropdownMenuItem onSelect={() => window.open(`/products/${p.slug}`, '_blank')}>
                                <ExternalLink /> View on website
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem onSelect={() => duplicate(p)}>
                              <Copy /> Duplicate
                            </DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => togglePublish(p)}>
                              {p.status === 'published' ? <EyeOff /> : <Eye />}
                              {p.status === 'published' ? 'Unpublish' : 'Publish'}
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive" onSelect={() => setToDelete(p)}>
                              <Trash2 /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
            <Pagination page={current} pageCount={pageCount} total={filtered.length} pageSize={PAGE_SIZE} onPage={setPage} />
          </>
        )}
      </Card>

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title={`Delete ${toDelete?.name}?`}
        description="The product will be removed from the catalogue and the website. Enquiries about it are kept."
        confirmLabel="Delete product"
        onConfirm={() => {
          if (!toDelete) return
          remove('products', toDelete.id)
          log('deleted product', toDelete.name)
          toast.success(`${toDelete.name} deleted`)
          setToDelete(null)
        }}
      />
    </>
  )
}
