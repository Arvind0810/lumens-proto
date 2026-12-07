import { useMemo, useState } from 'react'
import { Building2, Pencil, Plus, Quote, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Input, Textarea } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { SampleBadge } from '@/components/SampleBadge'
import type { Client } from '@/data/types'
import { initials, uid } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Field } from '../components/Field'
import { TableSkeleton, useFakeLoading } from '../components/loading'
import { PageHeader } from '../components/PageHeader'
import { SearchInput } from '../components/SearchInput'
import { PublishBadge } from '../components/status'
import { FormSheet } from '../secondary/FormSheet'
import { ListCard, RowActions, StatusSelect } from '../secondary/kit'

export default function AdminClientsPage() {
  const clients = useDemoStore((s) => s.clients)
  const remove = useDemoStore((s) => s.remove)
  const log = useDemoStore((s) => s.log)
  const loading = useFakeLoading()
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState<Client | 'new' | null>(null)
  const [toDelete, setToDelete] = useState<Client | null>(null)

  const filtered = useMemo(
    () =>
      clients
        .filter((c) => [c.name, c.sector].some((v) => v.toLowerCase().includes(q.trim().toLowerCase())))
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [clients, q],
  )

  return (
    <>
      <PageHeader
        title={
          <span className="flex items-center gap-2">
            Clients <SampleBadge label="Sample names" />
          </span>
        }
        description="Logo wall and short quotes shown on the Clients page."
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus /> Add client
          </Button>
        }
      />
      <ListCard toolbar={<SearchInput value={q} onChange={setQ} placeholder="Search clients" className="flex-1" label="Search clients" />}>
        {loading ? (
          <TableSkeleton rows={6} cols={3} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Building2} title="No clients found" action={<Button onClick={() => setEditing('new')}><Plus /> Add client</Button>} />
        ) : (
          <Table className="text-[13px]">
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Sector</TableHead>
                <TableHead>Quote</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Order</TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="min-w-56">
                    <button type="button" onClick={() => setEditing(c)} className="flex cursor-pointer items-center gap-3 text-left">
                      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border bg-muted font-semibold text-[11px] text-muted-foreground">
                        {initials(c.logoText)}
                      </span>
                      <span className="font-medium hover:text-amber-strong">{c.name}</span>
                    </button>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{c.sector}</TableCell>
                  <TableCell className="max-w-72">
                    {c.quote ? (
                      <span className="flex items-start gap-1.5 text-muted-foreground">
                        <Quote className="mt-0.5 size-3 shrink-0 text-amber-strong" />
                        <span className="line-clamp-1">{c.quote}</span>
                      </span>
                    ) : (
                      <span className="text-muted-foreground/60">—</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <PublishBadge status={c.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground tabular-nums">{c.sortOrder}</TableCell>
                  <TableCell>
                    <RowActions label={c.name}>
                      <DropdownMenuItem onSelect={() => setEditing(c)}>
                        <Pencil /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive" onSelect={() => setToDelete(c)}>
                        <Trash2 /> Delete
                      </DropdownMenuItem>
                    </RowActions>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </ListCard>
      <ClientSheet key={editing === 'new' ? 'new' : (editing?.id ?? 'closed')} value={editing} onClose={() => setEditing(null)} nextSort={clients.length + 1} />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Remove client?"
        description={`“${toDelete?.name}” will be removed from the logo wall.`}
        confirmLabel="Remove"
        onConfirm={() => {
          if (!toDelete) return
          remove('clients', toDelete.id)
          log('removed client', toDelete.name, '/admin/clients')
          toast.success('Client removed')
          setToDelete(null)
        }}
      />
    </>
  )
}

function ClientSheet({ value, onClose, nextSort }: { value: Client | 'new' | null; onClose: () => void; nextSort: number }) {
  const upsert = useDemoStore((s) => s.upsert)
  const isNew = value === 'new'
  const [form, setForm] = useState<Client>(
    value && value !== 'new'
      ? value
      : { id: uid('cl'), name: '', sector: '', logoText: '', quote: null, quoteBy: null, quoteRole: null, status: 'published', sortOrder: nextSort },
  )
  const [error, setError] = useState<string>()
  const set = (p: Partial<Client>) => setForm((f) => ({ ...f, ...p }))

  return (
    <FormSheet
      open={!!value}
      onClose={onClose}
      title={isNew ? 'Add client' : 'Edit client'}
      saveLabel={isNew ? 'Add client' : 'Save'}
      onSave={() => {
        if (!form.name.trim()) {
          setError('Client name is required')
          return
        }
        upsert('clients', { ...form, logoText: form.logoText.trim() || form.name.trim() })
        toast.success(isNew ? 'Client added' : 'Client saved')
        onClose()
      }}
    >
      <Field label="Client name" htmlFor="cl-name" required error={error}>
        <Input id="cl-name" value={form.name} aria-invalid={!!error} onChange={(e) => set({ name: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Sector" htmlFor="cl-sector">
          <Input id="cl-sector" value={form.sector} onChange={(e) => set({ sector: e.target.value })} placeholder="e.g. Warehousing" />
        </Field>
        <Field label="Logo text" htmlFor="cl-logo" hint="Shown until a logo file is uploaded.">
          <Input id="cl-logo" value={form.logoText} onChange={(e) => set({ logoText: e.target.value })} />
        </Field>
      </div>
      <Field label="Quote" htmlFor="cl-quote" hint="Optional. Short testimonial shown under the logo wall.">
        <Textarea id="cl-quote" rows={3} value={form.quote ?? ''} onChange={(e) => set({ quote: e.target.value || null })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Quote by" htmlFor="cl-by">
          <Input id="cl-by" value={form.quoteBy ?? ''} onChange={(e) => set({ quoteBy: e.target.value || null })} />
        </Field>
        <Field label="Role" htmlFor="cl-role">
          <Input id="cl-role" value={form.quoteRole ?? ''} onChange={(e) => set({ quoteRole: e.target.value || null })} />
        </Field>
        <Field label="Status" htmlFor="cl-status">
          <StatusSelect id="cl-status" value={form.status} onChange={(status) => set({ status })} />
        </Field>
        <Field label="Sort order" htmlFor="cl-sort">
          <Input id="cl-sort" type="number" min={1} value={form.sortOrder} onChange={(e) => set({ sortOrder: Number(e.target.value) || 1 })} />
        </Field>
      </div>
    </FormSheet>
  )
}
