import { useMemo, useState } from 'react'
import { Pencil, Trash2, UserPlus, Users as UsersIcon } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { DropdownMenuItem, DropdownMenuSeparator } from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { UserAvatar } from '@/components/ui/avatar'
import type { RoleId, User } from '@/data/types'
import { fmtRelative, uid } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { Field } from '../components/Field'
import { useCurrentUser } from '../components/hooks'
import { TableSkeleton, useFakeLoading } from '../components/loading'
import { PageHeader } from '../components/PageHeader'
import { SearchInput } from '../components/SearchInput'
import { EMAIL_RE, FilterSelect, ListCard, RowActions } from '../secondary/kit'

const AVATAR_COLORS = ['#D42A1F', '#4F8FD6', '#D46A9F', '#3BA58B', '#8A6BD1', '#E0714F']

export default function AdminUsersPage() {
  const users = useDemoStore((s) => s.users)
  const roles = useDemoStore((s) => s.roles)
  const upsert = useDemoStore((s) => s.upsert)
  const remove = useDemoStore((s) => s.remove)
  const log = useDemoStore((s) => s.log)
  const { user: me } = useCurrentUser()
  const loading = useFakeLoading()
  const [q, setQ] = useState('')
  const [role, setRole] = useState<'all' | RoleId>('all')
  const [editing, setEditing] = useState<User | 'new' | null>(null)
  const [toDelete, setToDelete] = useState<User | null>(null)
  const roleName = (id: RoleId) => roles.find((r) => r.id === id)?.name ?? id

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase()
    return users.filter((u) => (role === 'all' || u.roleId === role) && (!term || u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term)))
  }, [users, q, role])

  const toggleActive = (u: User, active: boolean) => {
    if (u.id === me.id) {
      toast.error("You can't deactivate your own account")
      return
    }
    upsert('users', { ...u, active })
    toast.success(active ? `${u.name} reactivated` : `${u.name} deactivated`, { description: active ? undefined : 'They can no longer sign in.' })
  }

  return (
    <>
      <PageHeader
        title="Users"
        description="People who can sign in to the admin console."
        actions={
          <Button onClick={() => setEditing('new')}>
            <UserPlus /> Invite user
          </Button>
        }
      />
      <ListCard
        toolbar={
          <>
            <SearchInput value={q} onChange={setQ} placeholder="Search name or email" className="flex-1" label="Search users" />
            <FilterSelect label="Filter by role" value={role} onChange={setRole} options={[{ value: 'all', label: 'All roles' }, ...roles.map((r) => ({ value: r.id, label: r.name }))]} />
          </>
        }
      >
        {loading ? (
          <TableSkeleton rows={5} cols={4} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={UsersIcon} title="No users match" description="Try another search or role." />
        ) : (
          <Table className="text-[13px]">
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Active</TableHead>
                <TableHead>Last login</TableHead>
                <TableHead className="w-10">
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((u) => (
                <TableRow key={u.id} className={u.active ? undefined : 'opacity-60'}>
                  <TableCell className="min-w-56">
                    <span className="flex items-center gap-3">
                      <UserAvatar name={u.name} color={u.avatarColor} />
                      <span>
                        <span className="block font-medium">
                          {u.name}
                          {u.id === me.id && <span className="ml-1.5 text-[11px] font-normal text-muted-foreground">(you)</span>}
                        </span>
                        <span className="block text-[11.5px] text-muted-foreground">{u.title}</span>
                      </span>
                    </span>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">{u.email}</TableCell>
                  <TableCell>
                    <Badge variant={u.roleId === 'super_admin' ? 'default' : 'secondary'}>{roleName(u.roleId)}</Badge>
                  </TableCell>
                  <TableCell>
                    <Switch checked={u.active} onCheckedChange={(v) => toggleActive(u, v)} aria-label={`${u.active ? 'Deactivate' : 'Activate'} ${u.name}`} disabled={u.id === me.id} />
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {u.lastLoginAt ? fmtRelative(u.lastLoginAt) : <Badge variant="info">Invited</Badge>}
                  </TableCell>
                  <TableCell>
                    <RowActions label={u.name}>
                      <DropdownMenuItem onSelect={() => setEditing(u)}>
                        <Pencil /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        variant="destructive"
                        disabled={u.id === me.id}
                        onSelect={() => setToDelete(u)}
                      >
                        <Trash2 /> {u.id === me.id ? "Can't remove yourself" : 'Remove user'}
                      </DropdownMenuItem>
                    </RowActions>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </ListCard>
      <UserDialog key={editing === 'new' ? 'new' : (editing?.id ?? 'closed')} value={editing} onClose={() => setEditing(null)} />
      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(o) => !o && setToDelete(null)}
        title="Remove user?"
        description={`${toDelete?.name} will lose access to the admin console. Their past activity stays in the log.`}
        confirmLabel="Remove user"
        onConfirm={() => {
          if (!toDelete) return
          remove('users', toDelete.id)
          log('removed user', toDelete.name, '/admin/users')
          toast.success('User removed')
          setToDelete(null)
        }}
      />
    </>
  )
}

function UserDialog({ value, onClose }: { value: User | 'new' | null; onClose: () => void }) {
  const users = useDemoStore((s) => s.users)
  const roles = useDemoStore((s) => s.roles)
  const upsert = useDemoStore((s) => s.upsert)
  const log = useDemoStore((s) => s.log)
  const isNew = value === 'new'
  const [form, setForm] = useState<User>(
    value && value !== 'new'
      ? value
      : { id: uid('u'), name: '', email: '', roleId: 'editor', active: true, lastLoginAt: null, avatarColor: AVATAR_COLORS[users.length % AVATAR_COLORS.length], title: '' },
  )
  const [errors, setErrors] = useState<{ name?: string; email?: string }>({})
  const set = (p: Partial<User>) => setForm((f) => ({ ...f, ...p }))

  const save = () => {
    const e: typeof errors = {}
    if (!form.name.trim()) e.name = 'Name is required'
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email address'
    else if (users.some((u) => u.id !== form.id && u.email.toLowerCase() === form.email.trim().toLowerCase())) e.email = 'A user with this email already exists'
    setErrors(e)
    if (Object.keys(e).length) return
    upsert('users', { ...form, name: form.name.trim(), email: form.email.trim() })
    if (isNew) {
      log('invited', form.name, '/admin/users')
      toast.success('Invitation sent', { description: `${form.email} will receive a sign-in link.` })
    } else toast.success('User updated')
    onClose()
  }

  return (
    <Dialog open={!!value} onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{isNew ? 'Invite a team member' : 'Edit user'}</DialogTitle>
          <DialogDescription>{isNew ? 'They’ll get an email with a link to set their password.' : 'Update name, title or role.'}</DialogDescription>
        </DialogHeader>
        <form
          className="space-y-4"
          noValidate
          onSubmit={(e) => {
            e.preventDefault()
            save()
          }}
        >
          <Field label="Full name" htmlFor="u-name" required error={errors.name}>
            <Input id="u-name" value={form.name} aria-invalid={!!errors.name} onChange={(e) => set({ name: e.target.value })} />
          </Field>
          <Field label="Work email" htmlFor="u-email" required error={errors.email}>
            <Input id="u-email" type="email" value={form.email} aria-invalid={!!errors.email} onChange={(e) => set({ email: e.target.value })} placeholder="name@lumensled.example" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Job title" htmlFor="u-title">
              <Input id="u-title" value={form.title} onChange={(e) => set({ title: e.target.value })} />
            </Field>
            <Field label="Role" htmlFor="u-role">
              <Select value={form.roleId} onValueChange={(v) => set({ roleId: v as RoleId })}>
                <SelectTrigger id="u-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {roles.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>
          <p className="text-[12.5px] text-muted-foreground">{roles.find((r) => r.id === form.roleId)?.description}</p>
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">{isNew ? 'Send invite' : 'Save'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
