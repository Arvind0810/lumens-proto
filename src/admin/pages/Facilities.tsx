import { useState } from 'react'
import { Factory, FlaskConical, MapPin, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Img } from '@/components/Img'
import { SampleBadge } from '@/components/SampleBadge'
import type { Facility } from '@/data/types'
import { fmtNumber, uid } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Field } from '../components/Field'
import { CardsSkeleton, useFakeLoading } from '../components/loading'
import { PageHeader } from '../components/PageHeader'
import { PublishBadge } from '../components/status'
import { FormSheet } from '../secondary/FormSheet'
import { ImageList } from '../secondary/ImageList'
import { StatusSelect } from '../secondary/kit'

export default function AdminFacilitiesPage() {
  const facilities = useDemoStore((s) => s.facilities)
  const remove = useDemoStore((s) => s.remove)
  const log = useDemoStore((s) => s.log)
  const loading = useFakeLoading()
  const [editing, setEditing] = useState<Facility | 'new' | null>(null)
  const [toDelete, setToDelete] = useState<Facility | null>(null)
  const sorted = [...facilities].sort((a, b) => a.sortOrder - b.sortOrder)

  return (
    <>
      <PageHeader
        title="Facilities"
        description="Manufacturing and R&D sections on the Facilities page."
        actions={
          <Button onClick={() => setEditing('new')}>
            <Plus /> Add facility
          </Button>
        }
      />
      {loading ? (
        <div className="grid gap-5 md:grid-cols-2">
          <CardsSkeleton count={2} className="h-80" />
        </div>
      ) : sorted.length === 0 ? (
        <Card>
          <EmptyState icon={Factory} title="No facilities yet" action={<Button onClick={() => setEditing('new')}><Plus /> Add facility</Button>} />
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {sorted.map((f) => (
            <Card key={f.id} className="flex flex-col overflow-hidden">
              <div className="relative">
                <Img mediaId={f.imageIds[0]} width={800} className="aspect-[16/8]" />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[11.5px] font-medium text-white backdrop-blur">
                  {f.kind === 'R&D' ? <FlaskConical className="size-3" /> : <Factory className="size-3" />} {f.kind}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-semibold">{f.name}</h2>
                  <PublishBadge status={f.status} />
                </div>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-[12.5px] text-muted-foreground">
                  <MapPin className="size-3.5" /> {f.location} · {fmtNumber(f.areaSqft)} sq ft <SampleBadge />
                </p>
                <p className="mt-3 line-clamp-2 text-[13px] text-muted-foreground">{f.summary}</p>
                <p className="mt-3 text-[12px] text-muted-foreground">{f.capabilities.length} capabilities · {f.imageIds.length} images</p>
                <div className="mt-4 flex gap-2 pt-1">
                  <Button variant="outline" size="sm" onClick={() => setEditing(f)}>
                    <Pencil /> Edit
                  </Button>
                  <Button variant="ghost" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => setToDelete(f)}>
                    <Trash2 /> Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
      <FacilitySheet key={editing === 'new' ? 'new' : (editing?.id ?? 'closed')} value={editing} onClose={() => setEditing(null)} nextSort={facilities.length + 1} />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Delete facility?"
        description={`“${toDelete?.name}” will be removed from the Facilities page.`}
        onConfirm={() => {
          if (!toDelete) return
          remove('facilities', toDelete.id)
          log('deleted facility', toDelete.name, '/admin/facilities')
          toast.success('Facility deleted')
          setToDelete(null)
        }}
      />
    </>
  )
}

function FacilitySheet({ value, onClose, nextSort }: { value: Facility | 'new' | null; onClose: () => void; nextSort: number }) {
  const upsert = useDemoStore((s) => s.upsert)
  const isNew = value === 'new'
  const [form, setForm] = useState<Facility>(
    value && value !== 'new'
      ? value
      : { id: uid('f'), name: '', kind: 'Manufacturing', location: '', areaSqft: 0, summary: '', imageIds: [], capabilities: [], status: 'draft', sortOrder: nextSort },
  )
  const [caps, setCaps] = useState(form.capabilities.join('\n'))
  const [error, setError] = useState<string>()
  const set = (p: Partial<Facility>) => setForm((f) => ({ ...f, ...p }))

  return (
    <FormSheet
      open={!!value}
      onClose={onClose}
      title={isNew ? 'Add facility' : 'Edit facility'}
      onSave={() => {
        if (!form.name.trim()) {
          setError('Name is required')
          return
        }
        upsert('facilities', { ...form, capabilities: caps.split('\n').map((c) => c.trim()).filter(Boolean) })
        toast.success(isNew ? 'Facility added' : 'Facility saved')
        onClose()
      }}
    >
      <Field label="Name" htmlFor="fa-name" required error={error}>
        <Input id="fa-name" value={form.name} aria-invalid={!!error} onChange={(e) => set({ name: e.target.value })} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type" htmlFor="fa-kind">
          <Select value={form.kind} onValueChange={(v) => set({ kind: v as Facility['kind'] })}>
            <SelectTrigger id="fa-kind">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Manufacturing">Manufacturing</SelectItem>
              <SelectItem value="R&D">R&amp;D</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="Area (sq ft)" htmlFor="fa-area">
          <Input id="fa-area" type="number" min={0} value={form.areaSqft} onChange={(e) => set({ areaSqft: Number(e.target.value) || 0 })} />
        </Field>
      </div>
      <Field label="Location" htmlFor="fa-loc">
        <Input id="fa-loc" value={form.location} onChange={(e) => set({ location: e.target.value })} />
      </Field>
      <Field label="Summary" htmlFor="fa-sum">
        <Textarea id="fa-sum" rows={3} value={form.summary} onChange={(e) => set({ summary: e.target.value })} />
      </Field>
      <Field label="Capabilities" htmlFor="fa-caps" hint="One per line. Shown as a checklist.">
        <Textarea id="fa-caps" rows={6} value={caps} onChange={(e) => setCaps(e.target.value)} />
      </Field>
      <div className="space-y-1.5">
        <Label>Images</Label>
        <ImageList value={form.imageIds} onChange={(imageIds) => set({ imageIds })} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Status" htmlFor="fa-status">
          <StatusSelect id="fa-status" value={form.status} onChange={(status) => set({ status })} />
        </Field>
        <Field label="Sort order" htmlFor="fa-sort">
          <Input id="fa-sort" type="number" min={1} value={form.sortOrder} onChange={(e) => set({ sortOrder: Number(e.target.value) || 1 })} />
        </Field>
      </div>
    </FormSheet>
  )
}
