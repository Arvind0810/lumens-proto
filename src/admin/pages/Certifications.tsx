import { useState } from 'react'
import { Award, BadgeCheck, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Input, Textarea } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { SampleBadge } from '@/components/SampleBadge'
import type { Certification } from '@/data/types'
import { uid } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Field } from '../components/Field'
import { TableSkeleton, useFakeLoading } from '../components/loading'
import { PageHeader } from '../components/PageHeader'
import { PublishBadge } from '../components/status'
import { FormSheet } from '../secondary/FormSheet'
import { ListCard, RowActions, StatusSelect } from '../secondary/kit'

export default function AdminCertificationsPage() {
  const certs = useDemoStore((s) => s.certifications)
  const remove = useDemoStore((s) => s.remove)
  const log = useDemoStore((s) => s.log)
  const loading = useFakeLoading()
  const [editing, setEditing] = useState<Certification | 'new' | null>(null)
  const [toDelete, setToDelete] = useState<Certification | null>(null)
  const sorted = [...certs].sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <>
      <PageHeader
        title={
          <span className="flex items-center gap-2">
            Certifications &amp; awards <SampleBadge label="Sample numbers" />
          </span>
        }
        description="Shown in the certifications gallery on the About page."
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus /> Add
          </Button>
        }
      />
      <ListCard>
        {loading ? (
          <TableSkeleton rows={6} cols={4} />
        ) : sorted.length === 0 ? (
          <EmptyState icon={Award} title="No certifications yet" action={<Button onClick={() => setEditing('new')}><Plus /> Add certification</Button>} />
        ) : (
          <Table className="text-[13px]">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Issuer</TableHead>
                <TableHead>Number</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="min-w-56">
                    <button type="button" onClick={() => setEditing(c)} className="flex cursor-pointer items-center gap-2.5 text-left">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/12 text-amber-strong">
                        {c.kind === 'Award' ? <Award className="size-4" /> : <BadgeCheck className="size-4" />}
                      </span>
                      <span className="font-medium hover:text-amber-strong">{c.name}</span>
                    </button>
                  </TableCell>
                  <TableCell>
                    <Badge variant={c.kind === 'Award' ? 'default' : 'secondary'}>{c.kind}</Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{c.issuer}</TableCell>
                  <TableCell className="font-mono text-[12px] whitespace-nowrap text-muted-foreground">{c.number}</TableCell>
                  <TableCell className="tabular-nums">{c.year > 0 ? c.year : <span className="text-muted-foreground">—</span>}</TableCell>
                  <TableCell>
                    <PublishBadge status={c.status} />
                  </TableCell>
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
      <CertSheet key={editing === 'new' ? 'new' : (editing?.id ?? 'closed')} value={editing} onClose={() => setEditing(null)} nextSort={certs.length + 1} />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete certification?"
        description={`“${toDelete?.name}” will be removed from the About page.`}
        onConfirm={() => {
          if (!toDelete) return
          remove('certifications', toDelete.id)
          log('deleted certification', toDelete.name, '/admin/certifications')
          toast.success('Certification deleted')
          setToDelete(null)
        }}
      />
    </>
  )
}

function CertSheet({ value, onClose, nextSort }: { value: Certification | 'new' | null; onClose: () => void; nextSort: number }) {
  const upsert = useDemoStore((s) => s.upsert)
  const isNew = value === 'new'
  const [form, setForm] = useState<Certification>(
    value && value !== 'new'
      ? value
      : { id: uid('ce'), name: '', issuer: '', number: '', year: new Date().getFullYear(), kind: 'Certification', description: '', status: 'published', sortOrder: nextSort },
  )
  const [errors, setErrors] = useState<{ name?: string; issuer?: string }>({})
  const set = (p: Partial<Certification>) => setForm((f) => ({ ...f, ...p }))

  return (
    <FormSheet
      open={!!value}
      onClose={onClose}
      title={isNew ? 'Add certification or award' : 'Edit certification'}
      onSave={() => {
        const e: typeof errors = {}
        if (!form.name.trim()) e.name = 'Name is required'
        if (!form.issuer.trim()) e.issuer = 'Issuer is required'
        setErrors(e)
        if (Object.keys(e).length) return
        upsert('certifications', form)
        toast.success(isNew ? 'Added' : 'Saved')
        onClose()
      }}
    >
      <Field label="Name" htmlFor="ce-name" required error={errors.name}>
        <Input id="ce-name" value={form.name} aria-invalid={!!errors.name} onChange={(e) => set({ name: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type" htmlFor="ce-kind">
          <Select value={form.kind} onValueChange={(v) => set({ kind: v as Certification['kind'] })}>
            <SelectTrigger id="ce-kind">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Certification">Certification</SelectItem>
              <SelectItem value="Award">Award</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Year" htmlFor="ce-year">
          <Input id="ce-year" type="number" value={form.year} onChange={(e) => set({ year: Number(e.target.value) || form.year })} />
        </Field>
      </div>
      <Field label="Issuer" htmlFor="ce-issuer" required error={errors.issuer}>
        <Input id="ce-issuer" value={form.issuer} aria-invalid={!!errors.issuer} onChange={(e) => set({ issuer: e.target.value })} />
      </Field>
      <Field label="Certificate number" htmlFor="ce-num">
        <Input id="ce-num" className="font-mono text-[13px]" value={form.number} onChange={(e) => set({ number: e.target.value })} />
      </Field>
      <Field label="Description" htmlFor="ce-desc">
        <Textarea id="ce-desc" rows={3} value={form.description} onChange={(e) => set({ description: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Status" htmlFor="ce-status">
          <StatusSelect id="ce-status" value={form.status} onChange={(status) => set({ status })} />
        </Field>
        <Field label="Sort order" htmlFor="ce-sort">
          <Input id="ce-sort" type="number" min={1} value={form.sortOrder} onChange={(e) => set({ sortOrder: Number(e.target.value) || 1 })} />
        </Field>
      </div>
    </FormSheet>
  )
}
