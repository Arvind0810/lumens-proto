import { Fragment, useMemo, useState } from 'react'
import { ChevronRight, FolderTree, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Input, Textarea } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Img } from '@/components/Img'
import { emptySeo } from '@/data/seed/catalogue'
import type { Category } from '@/data/types'
import { slugify } from '@/lib/slug'
import { cn, uid } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Field } from '../components/Field'
import { TableSkeleton, useFakeLoading } from '../components/loading'
import { ImageSlot } from '../components/MediaPicker'
import { PageHeader } from '../components/PageHeader'
import { ListCard, RowActions } from '../secondary/kit'

const META_TITLE_MAX = 60
const META_DESC_MAX = 160
const NO_PARENT = '__none'

export default function AdminCategoriesPage() {
  const categories = useDemoStore((s) => s.categories)
  const products = useDemoStore((s) => s.products)
  const remove = useDemoStore((s) => s.remove)
  const log = useDemoStore((s) => s.log)
  const loading = useFakeLoading()
  const [collapsed, setCollapsed] = useState<string[]>([])
  const [editing, setEditing] = useState<Category | null>(null)
  const [creating, setCreating] = useState(false)
  const [toDelete, setToDelete] = useState<Category | null>(null)

  const parents = useMemo(() => categories.filter((c) => !c.parentId).sort((a, b) => a.sortOrder - b.sortOrder), [categories])
  const childrenOf = (id: string) => categories.filter((c) => c.parentId === id).sort((a, b) => a.sortOrder - b.sortOrder)
  const countFor = (c: Category) => {
    const ids = [c.id, ...categories.filter((x) => x.parentId === c.id).map((x) => x.id)]
    return products.filter((p) => ids.includes(p.categoryId)).length
  }

  const askDelete = (c: Category) => {
    if (categories.some((x) => x.parentId === c.id)) {
      toast.error(`“${c.name}” has subcategories. Move or delete them first.`)
      return
    }
    const n = countFor(c)
    if (n) {
      toast.error(`“${c.name}” contains ${n} product${n > 1 ? 's' : ''}. Move them to another category first.`)
      return
    }
    setToDelete(c)
  }

  const row = (c: Category, child: boolean) => {
    const kids = child ? [] : childrenOf(c.id)
    const open = !collapsed.includes(c.id)
    return (
      <TableRow key={c.id} className={cn(child && 'bg-muted/20')}>
        <TableCell className="min-w-64">
          <div className={cn('flex items-center gap-2.5', child && 'pl-9')}>
            {!child &&
              (kids.length ? (
                <button
                  type="button"
                  onClick={() => setCollapsed((s) => (open ? [...s, c.id] : s.filter((x) => x !== c.id)))}
                  className="flex size-6 cursor-pointer items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                  aria-expanded={open}
                  aria-label={`${open ? 'Collapse' : 'Expand'} ${c.name}`}
                >
                  <ChevronRight className={cn('size-4 transition-transform', open && 'rotate-90')} />
                </button>
              ) : (
                <span className="size-6" />
              ))}
            {child ? (
              <span className="h-px w-3 bg-border" aria-hidden />
            ) : (
              <Img mediaId={c.imageId} width={120} className="size-9 shrink-0 rounded-md" />
            )}
            <button type="button" onClick={() => setEditing(c)} className="cursor-pointer text-left">
              <span className={cn('block hover:text-amber-strong', !child && 'font-medium')}>{c.name}</span>
              {!child && <span className="block text-[11.5px] text-muted-foreground">{kids.length} subcategories</span>}
            </button>
          </div>
        </TableCell>
        <TableCell className="font-mono text-[12px] text-muted-foreground">{c.slug}</TableCell>
        <TableCell className="tabular-nums">
          <span className={cn('rounded-md px-1.5 py-0.5', !child && 'bg-primary/12 font-medium text-amber-strong')}>{countFor(c)}</span>
        </TableCell>
        <TableCell className="text-muted-foreground tabular-nums">{c.sortOrder}</TableCell>
        <TableCell>
          <RowActions label={c.name}>
            <DropdownMenuItem onSelect={() => setEditing(c)}>
              <Pencil /> Edit
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive" onSelect={() => askDelete(c)}>
              <Trash2 /> Delete
            </DropdownMenuItem>
          </RowActions>
        </TableCell>
      </TableRow>
    )
  }

  return (
    <>
      <PageHeader
        title="Categories"
        description="Two-level product taxonomy used for website navigation and filters."
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus /> New category
          </Button>
        }
      />
      <ListCard>
        {loading ? (
          <TableSkeleton rows={6} cols={3} />
        ) : parents.length === 0 ? (
          <EmptyState icon={FolderTree} title="No categories yet" description="Create a category to start organising the catalogue." action={<Button onClick={() => setCreating(true)}><Plus /> New category</Button>} />
        ) : (
          <Table className="text-[13px]">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Slug</TableHead>
                <TableHead>Products</TableHead>
                <TableHead>Order</TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {parents.map((p) => (
                <Fragment key={p.id}>
                  {row(p, false)}
                  {!collapsed.includes(p.id) && childrenOf(p.id).map((c) => row(c, true))}
                </Fragment>
              ))}
            </TableBody>
          </Table>
        )}
      </ListCard>

      <CategoryDialog
        key={editing?.id ?? (creating ? 'new' : 'closed')}
        open={creating || !!editing}
        category={editing}
        parents={parents}
        onClose={() => {
          setCreating(false)
          setEditing(null)
        }}
      />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete category?"
        description={`“${toDelete?.name}” will be removed. It has no products.`}
        onConfirm={() => {
          if (!toDelete) return
          remove('categories', toDelete.id)
          log('deleted category', toDelete.name, '/admin/categories')
          toast.success('Category deleted')
          setToDelete(null)
        }}
      />
    </>
  )
}

function CategoryDialog({ open, category, parents, onClose }: { open: boolean; category: Category | null; parents: Category[]; onClose: () => void }) {
  const categories = useDemoStore((s) => s.categories)
  const upsert = useDemoStore((s) => s.upsert)
  const log = useDemoStore((s) => s.log)
  const isNew = !category
  const [form, setForm] = useState<Category>(
    category ?? { id: uid('c'), name: '', slug: '', parentId: null, description: '', imageId: null, sortOrder: parents.length + 1, seo: emptySeo() },
  )
  const [slugTouched, setSlugTouched] = useState(!isNew)
  const [errors, setErrors] = useState<{ name?: string; slug?: string }>({})
  const hasChildren = !!category && categories.some((c) => c.parentId === category.id)
  const set = (p: Partial<Category>) => setForm((f) => ({ ...f, ...p }))

  const save = () => {
    const e: typeof errors = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!form.slug) e.slug = 'Slug is required'
    else if (categories.some((c) => c.id !== form.id && c.slug === form.slug)) e.slug = 'Slug already in use'
    setErrors(e)
    if (Object.keys(e).length) return
    upsert('categories', { ...form, name: form.name.trim() })
    if (isNew) log('created category', form.name, '/admin/categories')
    toast.success(isNew ? 'Category created' : 'Category saved')
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{isNew ? 'New category' : `Edit ${category.name}`}</DialogTitle>
          <DialogDescription>Categories appear as filters on the Products page.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="cat-name" required error={errors.name}>
            <Input
              id="cat-name"
              value={form.name}
              aria-invalid={!!errors.name}
              onChange={(e) => set({ name: e.target.value, slug: slugTouched ? form.slug : slugify(e.target.value) })}
            />
          </Field>
          <Field label="Slug" htmlFor="cat-slug" required error={errors.slug}>
            <Input
              id="cat-slug"
              className="font-mono text-[13px]"
              value={form.slug}
              aria-invalid={!!errors.slug}
              onChange={(e) => {
                setSlugTouched(true)
                set({ slug: slugify(e.target.value) })
              }}
            />
          </Field>
          <Field label="Parent" htmlFor="cat-parent" hint={hasChildren ? 'Has subcategories, so it must stay top-level.' : undefined}>
            <Select value={form.parentId ?? NO_PARENT} onValueChange={(v) => set({ parentId: v === NO_PARENT ? null : v })} disabled={hasChildren}>
              <SelectTrigger id="cat-parent">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_PARENT}>None (top level)</SelectItem>
                {parents
                  .filter((p) => p.id !== form.id)
                  .map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </Field>
          <Field label="Sort order" htmlFor="cat-sort">
            <Input id="cat-sort" type="number" min={1} value={form.sortOrder} onChange={(e) => set({ sortOrder: Number(e.target.value) || 1 })} />
          </Field>
          <Field label="Description" htmlFor="cat-desc" className="sm:col-span-2">
            <Textarea id="cat-desc" rows={2} value={form.description} onChange={(e) => set({ description: e.target.value })} />
          </Field>
          <div className="space-y-1.5 sm:col-span-2">
            <Label>Image</Label>
            <ImageSlot mediaId={form.imageId} onChange={(imageId) => set({ imageId })} aspect="aspect-[3/1]" />
          </div>
          <Field label="Meta title" htmlFor="cat-mt" count={form.seo.metaTitle.length} max={META_TITLE_MAX} className="sm:col-span-2">
            <Input id="cat-mt" value={form.seo.metaTitle} onChange={(e) => set({ seo: { ...form.seo, metaTitle: e.target.value } })} />
          </Field>
          <Field label="Meta description" htmlFor="cat-md" count={form.seo.metaDescription.length} max={META_DESC_MAX} className="sm:col-span-2">
            <Textarea id="cat-md" rows={2} value={form.seo.metaDescription} onChange={(e) => set({ seo: { ...form.seo, metaDescription: e.target.value } })} />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={save}>{isNew ? 'Create category' : 'Save category'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
