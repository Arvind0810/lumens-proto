import { useState } from 'react'
import { Lock, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { UserAvatar } from '@/components/ui/avatar'
import { RESOURCES, type Permission, type Resource, type Role, type RoleId } from '@/data/types'
import { cn } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { useDraft, fakeSave } from '../components/hooks'
import { CardsSkeleton, useFakeLoading } from '../components/loading'
import { PageHeader } from '../components/PageHeader'
import { SaveBar } from '../components/SaveBar'

const PERMS: Permission[] = ['read', 'write', 'delete', 'publish']

export default function AdminRolesPage() {
  const roles = useDemoStore((s) => s.roles)
  const users = useDemoStore((s) => s.users)
  const loading = useFakeLoading()
  const [selected, setSelected] = useState<RoleId>('editor')
  const role = roles.find((r) => r.id === selected) ?? roles[0]

  return (
    <>
      <PageHeader title="Roles & permissions" description="Control what each role can see and change in the admin console." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" role="radiogroup" aria-label="Roles">
        {loading ? (
          <CardsSkeleton count={4} className="h-36" />
        ) : (
          roles.map((r) => {
            const members = users.filter((u) => u.roleId === r.id)
            const on = r.id === selected
            return (
              <button
                key={r.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setSelected(r.id)}
                className={cn(
                  'cursor-pointer rounded-xl border bg-card p-4 text-left transition outline-none hover:border-primary/60 focus-visible:ring-[3px] focus-visible:ring-ring/50',
                  on && 'border-primary bg-primary/5 shadow-[0_0_0_1px] shadow-primary',
                )}
              >
                <div className="flex items-center justify-between">
                  <span className={cn('flex size-8 items-center justify-center rounded-lg', on ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground')}>
                    <ShieldCheck className="size-4" />
                  </span>
                  <span className="text-[12px] text-muted-foreground">
                    {members.length} member{members.length === 1 ? '' : 's'}
                  </span>
                </div>
                <p className="mt-3 font-semibold">{r.name}</p>
                <p className="mt-1 line-clamp-2 text-[12.5px] text-muted-foreground">{r.description}</p>
                <div className="mt-3 flex -space-x-2">
                  {members.map((m) => (
                    <UserAvatar key={m.id} name={m.name} color={m.avatarColor} className="size-6 text-[9px] ring-2 ring-card" />
                  ))}
                </div>
              </button>
            )
          })
        )}
      </div>
      {!loading && role && <PermissionMatrix key={role.id} role={role} />}
    </>
  )
}

function PermissionMatrix({ role }: { role: Role }) {
  const upsert = useDemoStore((s) => s.upsert)
  const log = useDemoStore((s) => s.log)
  const { draft, setDraft, dirty, discard, commit } = useDraft(role.permissions)
  const [saving, setSaving] = useState(false)
  const locked = role.id === 'super_admin'

  const toggle = (res: Resource, perm: Permission, on: boolean) =>
    setDraft((d) => {
      let next = on ? [...d[res], perm] : d[res].filter((p) => p !== perm)
      // Any write/delete/publish implies read; removing read clears the rest.
      if (on && perm !== 'read' && !next.includes('read')) next = ['read', ...next]
      if (!on && perm === 'read') next = []
      return { ...d, [res]: PERMS.filter((p) => next.includes(p)) }
    })

  const save = async () => {
    setSaving(true)
    await fakeSave()
    upsert('roles', { ...role, permissions: draft })
    commit(draft)
    setSaving(false)
    log('updated permissions for', role.name, '/admin/roles')
    toast.success(`${role.name} permissions saved`)
  }

  return (
    <>
      <Card className="mt-6 overflow-hidden">
        <div className="flex flex-col gap-1 border-b px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-semibold">{role.name} permissions</h2>
            <p className="text-[12.5px] text-muted-foreground">Write, delete and publish include read access.</p>
          </div>
          {locked && (
            <p className="flex items-center gap-1.5 text-[12.5px] text-muted-foreground">
              <Lock className="size-3.5" /> Super Admin always has full access so nobody gets locked out.
            </p>
          )}
        </div>
        <Table className="text-[13px]">
          <TableHeader>
            <TableRow>
              <TableHead className="w-1/3">Resource</TableHead>
              {PERMS.map((p) => (
                <TableHead key={p} className="text-center capitalize">
                  {p}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {RESOURCES.map((res) => (
              <TableRow key={res}>
                <TableCell className="font-medium">{res}</TableCell>
                {PERMS.map((p) => (
                  <TableCell key={p} className="text-center">
                    <Checkbox
                      checked={draft[res].includes(p)}
                      disabled={locked}
                      onCheckedChange={(v) => toggle(res, p, v === true)}
                      aria-label={`${role.name}: ${p} ${res}`}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      {!locked && <SaveBar dirty={dirty} saving={saving} onSave={save} onDiscard={discard} saveLabel="Save permissions" />}
    </>
  )
}
