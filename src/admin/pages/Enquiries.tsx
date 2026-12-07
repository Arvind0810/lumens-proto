import { useMemo, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { AlarmClock, Inbox, Package } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectSeparator, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { UserAvatar } from '@/components/ui/avatar'
import type { EnquiryStatus } from '@/data/types'
import { followUpIsOverdue } from '../enquiry-utils'
import { cn, fmtDate, fmtRelative, fmtShort, isRecent } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { EmptyState } from '../components/EmptyState'
import { PageHeader } from '../components/PageHeader'
import { Pagination, usePaged } from '../components/Pagination'
import { SearchInput } from '../components/SearchInput'
import { EnquiryStatusBadge, ENQUIRY_STATUS, ENQUIRY_STATUSES } from '../components/status'
import { TableSkeleton, useFakeLoading } from '../components/loading'
import { useCurrentUser, useUserLookup } from '../components/hooks'

const PAGE_SIZE = 12
const ALL = 'all'
const ME = 'me'
const UNASSIGNED = 'unassigned'

export default function AdminEnquiriesPage() {
  const loading = useFakeLoading()
  const navigate = useNavigate()
  const enquiries = useDemoStore((s) => s.enquiries)
  const products = useDemoStore((s) => s.products)
  const users = useDemoStore((s) => s.users)
  const userById = useUserLookup()
  const { user: me } = useCurrentUser()
  const [params, setParams] = useSearchParams()
  const [page, setPage] = useState(1)

  const status = params.get('status') ?? ALL
  const type = params.get('type') ?? ALL
  const assignee = params.get('assignee') ?? ALL
  const q = params.get('q') ?? ''

  const setParam = (key: string, value: string) => {
    const next = new URLSearchParams(params)
    if (!value || value === ALL) next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
    setPage(1)
  }

  const productName = useMemo(() => new Map(products.map((p) => [p.id, p.name])), [products])

  const counts = useMemo(() => {
    const c = Object.fromEntries(ENQUIRY_STATUSES.map((s) => [s, 0])) as Record<EnquiryStatus, number>
    enquiries.forEach((e) => c[e.status]++)
    return c
  }, [enquiries])

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return enquiries
      .filter((e) => status === ALL || e.status === status)
      .filter((e) => type === ALL || e.type === type)
      .filter((e) =>
        assignee === ALL ? true : assignee === ME ? e.assigneeId === me.id : assignee === UNASSIGNED ? !e.assigneeId : e.assigneeId === assignee,
      )
      .filter(
        (e) =>
          !needle ||
          [e.number, e.name, e.company, e.email, e.city, productName.get(e.productId ?? '') ?? ''].some((f) => f.toLowerCase().includes(needle)),
      )
      .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt))
  }, [enquiries, status, type, assignee, q, me.id, productName])

  const { pageItems, pageCount, current } = usePaged(filtered, page, PAGE_SIZE)
  const overdueCount = enquiries.filter(followUpIsOverdue).length
  const hasFilters = status !== ALL || type !== ALL || assignee !== ALL || q

  return (
    <>
      <PageHeader
        title="Enquiries"
        description="Every quote request and contact form submission from the website."
        actions={
          overdueCount > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/8 px-3 py-1.5 text-[13px] font-medium text-destructive">
              <AlarmClock className="size-4" /> {overdueCount} overdue follow-up{overdueCount === 1 ? '' : 's'}
            </span>
          )
        }
      />

      <div className="-mx-1 mb-4 flex gap-1 overflow-x-auto px-1 pb-1 no-scrollbar" role="tablist" aria-label="Filter by status">
        {[ALL, ...ENQUIRY_STATUSES].map((s) => {
          const active = status === s
          const label = s === ALL ? 'All' : ENQUIRY_STATUS[s as EnquiryStatus].label
          const count = s === ALL ? enquiries.length : counts[s as EnquiryStatus]
          return (
            <button
              key={s}
              role="tab"
              aria-selected={active}
              onClick={() => setParam('status', s)}
              className={cn(
                'flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-[13px] transition outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                active ? 'border-primary/50 bg-primary/12 font-medium text-foreground' : 'bg-card text-muted-foreground hover:text-foreground',
              )}
            >
              {label}
              <span className={cn('rounded-full px-1.5 font-mono text-[11px] tabular-nums', active ? 'bg-primary text-primary-foreground' : 'bg-muted')}>{count}</span>
            </button>
          )
        })}
      </div>

      <Card className="overflow-hidden">
        <div className="flex flex-col gap-2 border-b p-3 md:flex-row md:items-center">
          <SearchInput value={q} onChange={(v) => setParam('q', v)} placeholder="Search number, name, company, product…" className="md:max-w-sm md:flex-1" />
          <div className="grid grid-cols-2 gap-2 md:ml-auto md:flex">
            <Select value={type} onValueChange={(v) => setParam('type', v)}>
              <SelectTrigger className="md:w-36" aria-label="Type">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All types</SelectItem>
                <SelectItem value="product">Product</SelectItem>
                <SelectItem value="general">General</SelectItem>
              </SelectContent>
            </Select>
            <Select value={assignee} onValueChange={(v) => setParam('assignee', v)}>
              <SelectTrigger className="md:w-44" aria-label="Assignee">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL}>All assignees</SelectItem>
                <SelectItem value={ME}>Assigned to me</SelectItem>
                <SelectItem value={UNASSIGNED}>Unassigned</SelectItem>
                <SelectSeparator />
                {users.map((u) => (
                  <SelectItem key={u.id} value={u.id}>
                    {u.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={8} />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={hasFilters ? 'No enquiries match these filters' : 'No enquiries yet'}
            description={hasFilters ? 'Try a different status or assignee, or clear the search.' : 'New submissions from the website will appear here.'}
            action={
              hasFilters ? (
                <Button variant="outline" onClick={() => setParams({}, { replace: true })}>
                  Clear filters
                </Button>
              ) : (
                <Button asChild variant="outline">
                  <Link to="/contact" target="_blank">
                    Open contact page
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
                  <TableHead>Number</TableHead>
                  <TableHead>From</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Assignee</TableHead>
                  <TableHead>Follow-up</TableHead>
                  <TableHead className="text-right">Received</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pageItems.map((e) => {
                  const assigneeUser = e.assigneeId ? userById.get(e.assigneeId) : undefined
                  const overdue = followUpIsOverdue(e)
                  const fresh = isRecent(e.receivedAt)
                  return (
                    <TableRow key={e.id} className="cursor-pointer" onClick={() => navigate(`/admin/enquiries/${e.id}`)}>
                      <TableCell>
                        <Link
                          to={`/admin/enquiries/${e.id}`}
                          onClick={(ev) => ev.stopPropagation()}
                          className="font-mono text-[12.5px] font-medium hover:text-amber-strong"
                        >
                          {e.number}
                        </Link>
                        {fresh && <span className="ml-2 rounded bg-primary px-1 py-px text-[10px] font-semibold text-primary-foreground">NEW</span>}
                      </TableCell>
                      <TableCell className="max-w-56">
                        <p className={cn('truncate', e.status === 'new' && 'font-semibold')}>{e.name}</p>
                        <p className="truncate text-[12px] text-muted-foreground">{e.company}</p>
                      </TableCell>
                      <TableCell className="max-w-48">
                        {e.productId ? (
                          <span className="flex items-center gap-1.5 truncate">
                            <Package className="size-3.5 shrink-0 text-muted-foreground" />
                            <span className="truncate">{productName.get(e.productId) ?? 'Removed product'}</span>
                          </span>
                        ) : (
                          <span className="text-muted-foreground">General</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <EnquiryStatusBadge status={e.status} />
                      </TableCell>
                      <TableCell>
                        {assigneeUser ? (
                          <span className="flex items-center gap-2 whitespace-nowrap">
                            <UserAvatar name={assigneeUser.name} color={assigneeUser.avatarColor} className="size-6 text-[9.5px]" />
                            {assigneeUser.name.split(' ')[0]}
                          </span>
                        ) : (
                          <span className="text-muted-foreground italic">Unassigned</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {e.followUpAt ? (
                          <span
                            className={cn('inline-flex items-center gap-1 whitespace-nowrap', overdue && 'font-medium text-destructive')}
                            title={overdue ? 'Overdue' : undefined}
                          >
                            {overdue && <AlarmClock className="size-3.5" />}
                            {fmtShort(e.followUpAt)}
                            {overdue && <span className="sr-only">(overdue)</span>}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                      <TableCell className="text-right whitespace-nowrap text-muted-foreground" title={fmtDate(e.receivedAt)}>
                        {fmtRelative(e.receivedAt)}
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
    </>
  )
}
