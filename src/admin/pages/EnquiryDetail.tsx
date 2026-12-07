import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { addDays, format } from 'date-fns'
import {
  AlarmClock,
  ArrowRightLeft,
  Building2,
  CalendarClock,
  Inbox,
  Mail,
  MapPin,
  MessageSquareText,
  Package,
  Phone,
  StickyNote,
  Trash2,
  UserPlus,
  type LucideIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input, Textarea } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select'
import { UserAvatar } from '@/components/ui/avatar'
import { Img } from '@/components/Img'
import type { Enquiry, EnquiryEvent, EnquiryStatus, User } from '@/data/types'
import { cn, fmtDate, fmtDateTime, fmtRelative } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { EnquiryStatusBadge, ENQUIRY_STATUS, ENQUIRY_STATUSES } from '../components/status'
import { useCurrentUser, useUserLookup } from '../components/hooks'
import { followUpIsOverdue } from '../enquiry-utils'

const UNASSIGNED = 'unassigned'
const toDateInput = (iso: string | null) => (iso ? format(new Date(iso), 'yyyy-MM-dd') : '')
const FOLLOW_UP_HOUR = 10

function dateInputToIso(value: string): string {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, m - 1, d, FOLLOW_UP_HOUR).toISOString()
}

/* ---------------------------------------------------------------- timeline */

const EVENT_ICON: Record<EnquiryEvent['kind'], { icon: LucideIcon; tone: string }> = {
  received: { icon: Inbox, tone: 'bg-info/15 text-info' },
  status: { icon: ArrowRightLeft, tone: 'bg-primary/15 text-amber-strong' },
  assigned: { icon: UserPlus, tone: 'bg-success/15 text-success' },
  note: { icon: StickyNote, tone: 'bg-secondary text-foreground' },
  followup: { icon: CalendarClock, tone: 'bg-primary/15 text-amber-strong' },
}

function describeEvent(ev: EnquiryEvent, users: Map<string, User>): ReactNode {
  const actor = ev.byUserId ? (users.get(ev.byUserId)?.name ?? 'Someone') : 'Website'
  const strong = (t: ReactNode) => <span className="font-medium text-foreground">{t}</span>
  switch (ev.kind) {
    case 'received':
      return <>Enquiry received via {strong(ev.text ?? 'website')}</>
    case 'status':
      return (
        <>
          {strong(actor)} changed status from {strong(ENQUIRY_STATUS[ev.from as EnquiryStatus]?.label ?? ev.from)} to{' '}
          {strong(ENQUIRY_STATUS[ev.to as EnquiryStatus]?.label ?? ev.to)}
        </>
      )
    case 'assigned':
      return ev.to ? (
        <>
          {strong(actor)} assigned this to {strong(users.get(ev.to)?.name ?? 'a teammate')}
        </>
      ) : (
        <>{strong(actor)} removed the assignee</>
      )
    case 'note':
      return <>{strong(actor)} added a note</>
    case 'followup':
      return ev.to ? (
        <>
          {strong(actor)} set a follow-up for {strong(fmtDate(ev.to))}
        </>
      ) : (
        <>{strong(actor)} cleared the follow-up</>
      )
  }
}

function Timeline({ enquiry }: { enquiry: Enquiry }) {
  const users = useUserLookup()
  const events = [...enquiry.timeline].reverse()
  return (
    <ol className="relative" aria-label="Activity timeline">
      {events.map((ev, i) => {
        const meta = EVENT_ICON[ev.kind]
        const author = ev.byUserId ? users.get(ev.byUserId) : undefined
        return (
          <li key={ev.id} className="relative flex gap-3 pb-5 last:pb-0 animate-in fade-in-0 slide-in-from-top-1 duration-300">
            {i < events.length - 1 && <span className="absolute top-8 bottom-0 left-[15px] w-px bg-border" aria-hidden />}
            <span className={cn('relative z-10 flex size-8 shrink-0 items-center justify-center rounded-full ring-4 ring-card', meta.tone)}>
              <meta.icon className="size-3.5" />
            </span>
            <div className="min-w-0 flex-1 pt-1">
              <p className="text-[13px] text-muted-foreground">{describeEvent(ev, users)}</p>
              <time className="text-[11.5px] text-muted-foreground/80" dateTime={ev.at} title={fmtDateTime(ev.at)}>
                {fmtRelative(ev.at)} · {fmtDateTime(ev.at)}
              </time>
              {ev.kind === 'note' && ev.text && (
                <div className="mt-2 flex gap-2.5 rounded-lg border bg-muted/40 p-3 text-[13.5px] leading-relaxed whitespace-pre-wrap">
                  {author && <UserAvatar name={author.name} color={author.avatarColor} className="size-6 text-[9.5px]" />}
                  <p className="min-w-0 flex-1">{ev.text}</p>
                </div>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

/* ------------------------------------------------------------ side cards */

function StatusCard({ enquiry }: { enquiry: Enquiry }) {
  const setStatus = useDemoStore((s) => s.setEnquiryStatus)
  const [status, setStatusDraft] = useState<EnquiryStatus>(enquiry.status)
  const [note, setNote] = useState('')
  const changed = status !== enquiry.status

  const apply = () => {
    setStatus(enquiry.id, status, note)
    toast.success(`Status set to ${ENQUIRY_STATUS[status].label}`, { description: enquiry.number })
    setNote('')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Status</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <Select value={status} onValueChange={(v) => setStatusDraft(v as EnquiryStatus)}>
          <SelectTrigger aria-label="Status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ENQUIRY_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                <span className="flex items-center gap-2">
                  <span className={cn('size-2 rounded-full', ENQUIRY_STATUS[s].dot)} />
                  {ENQUIRY_STATUS[s].label}
                </span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {changed && (
          <div className="space-y-1.5 animate-in fade-in-0 slide-in-from-top-1">
            <Label htmlFor="status-note" className="text-[12.5px] font-normal text-muted-foreground">
              Add a note (optional)
            </Label>
            <Textarea
              id="status-note"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={status === 'quoted' ? 'e.g. Sent quote Q-2612 for 40 units, valid 30 days' : 'Why is the status changing?'}
              className="min-h-16 text-[13px]"
            />
          </div>
        )}
        <Button className="w-full" disabled={!changed} onClick={apply}>
          Update status
        </Button>
      </CardContent>
    </Card>
  )
}

function AssigneeCard({ enquiry }: { enquiry: Enquiry }) {
  const assign = useDemoStore((s) => s.assignEnquiry)
  const users = useDemoStore((s) => s.users)
  const { user: me } = useCurrentUser()
  const current = users.find((u) => u.id === enquiry.assigneeId)

  const change = (userId: string | null) => {
    assign(enquiry.id, userId)
    const name = users.find((u) => u.id === userId)?.name
    toast.success(name ? `Assigned to ${name}` : 'Assignee removed')
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Assignee</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {current ? (
          <div className="flex items-center gap-3">
            <UserAvatar name={current.name} color={current.avatarColor} />
            <div className="min-w-0 leading-tight">
              <p className="truncate text-sm font-medium">{current.name}</p>
              <p className="truncate text-[12px] text-muted-foreground">{current.title}</p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Nobody is working on this yet.</p>
        )}
        <Select value={enquiry.assigneeId ?? UNASSIGNED} onValueChange={(v) => change(v === UNASSIGNED ? null : v)}>
          <SelectTrigger aria-label="Assignee">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
            <SelectSeparator />
            {users
              .filter((u) => u.active || u.id === enquiry.assigneeId)
              .map((u) => (
                <SelectItem key={u.id} value={u.id}>
                  {u.name}
                  {u.id === me.id ? ' (you)' : ''}
                </SelectItem>
              ))}
          </SelectContent>
        </Select>
        {enquiry.assigneeId !== me.id && (
          <Button variant="outline" size="sm" className="w-full" onClick={() => change(me.id)}>
            <UserPlus /> Assign to me
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

const QUICK_FOLLOW_UPS = [
  { label: 'Tomorrow', days: 1 },
  { label: 'In 3 days', days: 3 },
  { label: 'Next week', days: 7 },
]

function FollowUpCard({ enquiry }: { enquiry: Enquiry }) {
  const setFollowUp = useDemoStore((s) => s.setEnquiryFollowUp)
  const overdue = followUpIsOverdue(enquiry)

  const set = (iso: string | null) => {
    setFollowUp(enquiry.id, iso)
    toast.success(iso ? `Follow-up set for ${fmtDate(iso)}` : 'Follow-up cleared')
  }

  return (
    <Card className={cn(overdue && 'border-destructive/40')}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          Follow-up
          {overdue && (
            <span className="inline-flex items-center gap-1 rounded-full bg-destructive/12 px-2 py-0.5 text-[11px] font-medium text-destructive">
              <AlarmClock className="size-3" /> Overdue
            </span>
          )}
        </CardTitle>
        <CardDescription>We’ll remind the assignee on this date.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Label htmlFor="follow-up" className="sr-only">
            Follow-up date
          </Label>
          <Input
            id="follow-up"
            type="date"
            value={toDateInput(enquiry.followUpAt)}
            onChange={(e) => e.target.value && set(dateInputToIso(e.target.value))}
            className={cn(overdue && 'border-destructive/50 text-destructive')}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {QUICK_FOLLOW_UPS.map((q) => (
            <Button key={q.days} variant="outline" size="sm" onClick={() => set(addDays(new Date().setHours(FOLLOW_UP_HOUR, 0, 0, 0), q.days).toISOString())}>
              {q.label}
            </Button>
          ))}
          {enquiry.followUpAt && (
            <Button variant="ghost" size="sm" onClick={() => set(null)}>
              Clear
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

function DeleteCard({ enquiry }: { enquiry: Enquiry }) {
  const remove = useDemoStore((s) => s.remove)
  const log = useDemoStore((s) => s.log)
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  return (
    <Card className="border-destructive/30 bg-destructive/[0.03]">
      <CardHeader>
        <CardTitle className="text-destructive">Delete enquiry</CardTitle>
        <CardDescription>Permanently removes this enquiry and its history. Mark it as Spam instead if you only want it out of the inbox.</CardDescription>
      </CardHeader>
      <CardContent>
        <Button variant="destructive" className="w-full" onClick={() => setOpen(true)}>
          <Trash2 /> Delete enquiry
        </Button>
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          title={`Delete ${enquiry.number}?`}
          description={`The enquiry from ${enquiry.name} (${enquiry.company}) and its full activity timeline will be removed. This can’t be undone.`}
          confirmLabel="Delete enquiry"
          onConfirm={() => {
            remove('enquiries', enquiry.id)
            log('deleted enquiry', enquiry.number)
            toast.success(`${enquiry.number} deleted`)
            navigate('/admin/enquiries')
          }}
        />
      </CardContent>
    </Card>
  )
}

/* ------------------------------------------------------------------ page */

function InfoRow({ icon: Icon, children }: { icon: LucideIcon; children: ReactNode }) {
  return (
    <li className="flex items-start gap-3 text-[13.5px]">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
      <div className="min-w-0 break-words">{children}</div>
    </li>
  )
}

function NoteBox({ enquiryId }: { enquiryId: string }) {
  const addNote = useDemoStore((s) => s.addEnquiryNote)
  const { user } = useCurrentUser()
  const [text, setText] = useState('')
  const [error, setError] = useState('')
  const submit = () => {
    if (!text.trim()) {
      setError('Write something before adding the note')
      return
    }
    addNote(enquiryId, text)
    setText('')
    setError('')
    toast.success('Note added')
  }
  return (
    <div className="flex gap-3">
      <UserAvatar name={user.name} color={user.avatarColor} />
      <div className="min-w-0 flex-1 space-y-2">
        <Label htmlFor="note" className="sr-only">
          Add a note
        </Label>
        <Textarea
          id="note"
          value={text}
          onChange={(e) => {
            setText(e.target.value)
            if (error) setError('')
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) submit()
          }}
          placeholder="Add a note for the team: call summary, quote details, next steps…"
          aria-invalid={!!error}
          className="min-h-20"
        />
        <div className="flex items-center justify-between gap-2">
          <p className={cn('text-[12px]', error ? 'text-destructive' : 'text-muted-foreground')}>{error || 'Press ⌘/Ctrl + Enter to add'}</p>
          <Button size="sm" onClick={submit}>
            <MessageSquareText /> Add note
          </Button>
        </div>
      </div>
    </div>
  )
}

export default function AdminEnquiryDetailPage() {
  const { id } = useParams()
  const enquiry = useDemoStore((s) => s.enquiries.find((e) => e.id === id))
  const product = useDemoStore((s) => s.products.find((p) => p.id === enquiry?.productId))

  if (!enquiry) {
    return (
      <EmptyState
        icon={Inbox}
        title="Enquiry not found"
        description="It may have been deleted, or the link is out of date."
        action={
          <Button asChild variant="outline">
            <Link to="/admin/enquiries">Back to enquiries</Link>
          </Button>
        }
      />
    )
  }

  const phoneHref = `tel:${enquiry.phone.replace(/[^\d+]/g, '')}`

  return (
    <>
      <PageHeader
        back={{ to: '/admin/enquiries', label: 'Enquiries' }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            <span className="font-mono">{enquiry.number}</span>
            <EnquiryStatusBadge status={enquiry.status} />
          </span>
        }
        description={
          <>
            {enquiry.name} · {enquiry.company} · received {fmtRelative(enquiry.receivedAt)} via {enquiry.source.toLowerCase()}
          </>
        }
        actions={
          <>
            <Button variant="outline" asChild>
              <a href={phoneHref}>
                <Phone /> Call
              </a>
            </Button>
            <Button asChild>
              <a href={`mailto:${enquiry.email}?subject=${encodeURIComponent(`Re: your enquiry ${enquiry.number}`)}`}>
                <Mail /> Reply by email
              </a>
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-6">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <Card>
              <CardHeader>
                <CardTitle>Message</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-[14.5px] leading-relaxed whitespace-pre-wrap">{enquiry.message}</p>
                {product ? (
                  <Link
                    to={`/admin/products/${product.id}`}
                    className="flex items-center gap-3 rounded-lg border bg-muted/30 p-2.5 transition hover:border-primary/50"
                  >
                    <Img mediaId={product.images[0]?.mediaId} width={160} className="size-12 shrink-0 rounded-md" />
                    <div className="min-w-0">
                      <p className="text-[11.5px] text-muted-foreground">Enquiring about</p>
                      <p className="truncate text-sm font-medium">{product.name}</p>
                      <p className="font-mono text-[11.5px] text-muted-foreground">{product.sku}</p>
                    </div>
                  </Link>
                ) : (
                  <p className="inline-flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-[13px] text-muted-foreground">
                    <Package className="size-4" /> General enquiry, not about a specific product
                  </p>
                )}
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Contact</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  <InfoRow icon={Building2}>
                    <p className="font-medium">{enquiry.name}</p>
                    <p className="text-muted-foreground">{enquiry.company}</p>
                  </InfoRow>
                  <InfoRow icon={Mail}>
                    <a href={`mailto:${enquiry.email}`} className="text-amber-strong underline-offset-2 hover:underline">
                      {enquiry.email}
                    </a>
                  </InfoRow>
                  <InfoRow icon={Phone}>
                    <a href={phoneHref} className="font-mono text-[13px] text-amber-strong underline-offset-2 hover:underline">
                      {enquiry.phone}
                    </a>
                  </InfoRow>
                  {enquiry.city && <InfoRow icon={MapPin}>{enquiry.city}</InfoRow>}
                </ul>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Activity</CardTitle>
              <CardDescription>Everything that has happened on this enquiry, newest first.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <NoteBox enquiryId={enquiry.id} />
              <Timeline enquiry={enquiry} />
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-20 xl:self-start">
          <StatusCard key={`s-${enquiry.status}`} enquiry={enquiry} />
          <AssigneeCard enquiry={enquiry} />
          <FollowUpCard enquiry={enquiry} />
          <DeleteCard enquiry={enquiry} />
        </aside>
      </div>
    </>
  )
}
