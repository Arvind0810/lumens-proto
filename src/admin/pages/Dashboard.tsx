import { useMemo } from 'react'
import { Link } from 'react-router'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipContentProps } from 'recharts'
import type { NameType, ValueType } from 'recharts/types/component/DefaultTooltipContent'
import { AlarmClock, ArrowRight, ArrowUpRight, Boxes, CalendarClock, Inbox, Newspaper, Plus, type LucideIcon } from 'lucide-react'
import { addDays, format, startOfWeek, subWeeks } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { UserAvatar } from '@/components/ui/avatar'
import { cn, fmtRelative, isRecent } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { useCurrentUser, useUserLookup } from '../components/hooks'
import { CardsSkeleton, useFakeLoading } from '../components/loading'
import { EnquiryStatusBadge, ENQUIRY_STATUS, ENQUIRY_STATUSES } from '../components/status'
import { followUpIsOverdue, OPEN_STATUSES } from '../enquiry-utils'

const WEEKS_SHOWN = 9
const RECENT_ENQUIRIES = 6
const RECENT_ACTIVITY = 8

function Kpi({
  label,
  value,
  icon: Icon,
  to,
  hint,
  alert,
}: {
  label: string
  value: number
  icon: LucideIcon
  to: string
  hint: React.ReactNode
  alert?: boolean
}) {
  return (
    <Link to={to} className="group outline-none">
      <Card className="relative h-full overflow-hidden p-5 transition group-hover:border-primary/50 group-hover:shadow-[0_0_0_1px] group-hover:shadow-primary/20 group-focus-visible:ring-[3px] group-focus-visible:ring-ring/50">
        <div className="pointer-events-none absolute -top-10 -right-10 size-32 rounded-full bg-primary/10 opacity-0 blur-2xl transition group-hover:opacity-100" />
        <div className="flex items-start justify-between">
          <p className="text-[13px] text-muted-foreground">{label}</p>
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary/12 text-amber-strong">
            <Icon className="size-4" />
          </span>
        </div>
        <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{value}</p>
        <p className={cn('mt-1 flex items-center gap-1 text-[12.5px]', alert ? 'font-medium text-destructive' : 'text-muted-foreground')}>{hint}</p>
      </Card>
    </Link>
  )
}

interface WeekPoint {
  label: string
  range: string
  count: number
}

function ChartTooltip({ active, payload }: Partial<TooltipContentProps<ValueType, NameType>>) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload as WeekPoint
  return (
    <div className="rounded-lg border bg-popover px-3 py-2 text-[12.5px] shadow-lg">
      <p className="text-muted-foreground">Week of {point.range}</p>
      <p className="mt-0.5 font-medium text-foreground">
        <span className="mr-1.5 inline-block size-2 rounded-full bg-primary align-middle" />
        {point.count} {point.count === 1 ? 'enquiry' : 'enquiries'}
      </p>
    </div>
  )
}

function EnquiriesChart() {
  const enquiries = useDemoStore((s) => s.enquiries)
  const data = useMemo<WeekPoint[]>(() => {
    const thisWeek = startOfWeek(new Date(), { weekStartsOn: 1 })
    return Array.from({ length: WEEKS_SHOWN }, (_, i) => {
      const start = subWeeks(thisWeek, WEEKS_SHOWN - 1 - i)
      const end = addDays(start, 7)
      const count = enquiries.filter((e) => {
        const t = new Date(e.receivedAt)
        return t >= start && t < end && e.status !== 'spam'
      }).length
      return { label: format(start, 'd MMM'), range: `${format(start, 'd MMM')} – ${format(addDays(start, 6), 'd MMM')}`, count }
    })
  }, [enquiries])
  const total = data.reduce((n, d) => n + d.count, 0)

  return (
    <Card className="lg:col-span-2">
      <CardHeader className="flex-row items-start justify-between">
        <div>
          <CardTitle>Enquiries per week</CardTitle>
          <CardDescription>
            {total} enquiries in the last {WEEKS_SHOWN} weeks, spam excluded
          </CardDescription>
        </div>
      </CardHeader>
      <CardContent className="pt-2 pr-3 pl-1">
        <div className="h-64" role="img" aria-label={`Weekly enquiries: ${data.map((d) => `${d.label} ${d.count}`).join(', ')}`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="enqFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="0" />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 11.5 }} dy={6} />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} tick={{ fill: 'var(--muted-foreground)', fontSize: 11.5 }} />
              <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--muted-foreground)', strokeOpacity: 0.4, strokeWidth: 1 }} />
              <Area
                type="monotone"
                dataKey="count"
                stroke="var(--primary)"
                strokeWidth={2}
                fill="url(#enqFill)"
                activeDot={{ r: 5, stroke: 'var(--card)', strokeWidth: 2, fill: 'var(--primary)' }}
                dot={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  )
}

function StatusBreakdown() {
  const enquiries = useDemoStore((s) => s.enquiries)
  const counts = ENQUIRY_STATUSES.map((status) => ({ status, count: enquiries.filter((e) => e.status === status).length }))
  const max = Math.max(1, ...counts.map((c) => c.count))
  return (
    <Card>
      <CardHeader>
        <CardTitle>Enquiries by status</CardTitle>
        <CardDescription>All {enquiries.length} enquiries on record</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3.5">
          {counts.map(({ status, count }) => (
            <li key={status}>
              <Link to={`/admin/enquiries?status=${status}`} className="group block rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50" title={`${count} ${ENQUIRY_STATUS[status].label}`}>
                <div className="mb-1.5 flex items-center justify-between text-[13px]">
                  <span className="group-hover:text-foreground">{ENQUIRY_STATUS[status].label}</span>
                  <span className="font-mono text-[12.5px] text-muted-foreground tabular-nums">{count}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={cn('h-full rounded-full transition-all duration-500', status === 'closed' || status === 'spam' ? 'bg-muted-foreground/40' : ENQUIRY_STATUS[status].dot)}
                    style={{ width: `${(count / max) * 100}%` }}
                  />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

function RecentEnquiries() {
  const enquiries = useDemoStore((s) => s.enquiries)
  const products = useDemoStore((s) => s.products)
  const recent = [...enquiries].sort((a, b) => b.receivedAt.localeCompare(a.receivedAt)).slice(0, RECENT_ENQUIRIES)
  return (
    <Card className="lg:col-span-2">
      <CardHeader className="flex-row items-center justify-between">
        <div>
          <CardTitle>Recent enquiries</CardTitle>
          <CardDescription>Newest submissions from the website</CardDescription>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link to="/admin/enquiries">
            View all <ArrowRight />
          </Link>
        </Button>
      </CardHeader>
      <CardContent className="px-2 pt-2 pb-2">
        <ul>
          {recent.map((e, i) => {
            const product = products.find((p) => p.id === e.productId)
            const fresh = isRecent(e.receivedAt)
            return (
              <li key={e.id} className={cn(i === 0 && fresh && 'animate-in fade-in-0 slide-in-from-top-2 duration-500')}>
                <Link
                  to={`/admin/enquiries/${e.id}`}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 transition outline-none hover:bg-muted/60 focus-visible:ring-[3px] focus-visible:ring-ring/50',
                    fresh && 'bg-primary/[0.07]',
                  )}
                >
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-[13.5px]">
                      <span className="truncate font-medium">{e.name}</span>
                      <span className="hidden truncate text-muted-foreground sm:inline">· {e.company}</span>
                    </p>
                    <p className="truncate text-[12px] text-muted-foreground">
                      <span className="font-mono">{e.number}</span> · {product ? product.name : 'General enquiry'}
                    </p>
                  </div>
                  <EnquiryStatusBadge status={e.status} />
                  <span className="hidden w-20 text-right text-[12px] text-muted-foreground sm:block">{fmtRelative(e.receivedAt)}</span>
                </Link>
              </li>
            )
          })}
        </ul>
      </CardContent>
    </Card>
  )
}

function ActivityFeed() {
  const activity = useDemoStore((s) => s.activity)
  const users = useUserLookup()
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent activity</CardTitle>
        <CardDescription>What the team has been doing</CardDescription>
      </CardHeader>
      <CardContent className="pt-3">
        <ol className="space-y-4">
          {activity.slice(0, RECENT_ACTIVITY).map((a) => {
            const u = users.get(a.userId)
            const target = <span className="font-medium text-foreground">{a.verb.includes('blog') || a.verb === 'published' ? `‘${a.target}’` : a.target}</span>
            return (
              <li key={a.id} className="flex gap-3">
                <UserAvatar name={u?.name ?? '?'} color={u?.avatarColor} className="size-7 text-[10px]" />
                <div className="min-w-0 text-[13px] leading-snug">
                  <p className="text-muted-foreground">
                    <span className="font-medium text-foreground">{u?.name.split(' ')[0] ?? 'Someone'}</span> {a.verb}{' '}
                    {a.link ? (
                      <Link to={a.link} className="hover:underline">
                        {target}
                      </Link>
                    ) : (
                      target
                    )}
                  </p>
                  <p className="mt-0.5 text-[11.5px] text-muted-foreground/80">{fmtRelative(a.at)}</p>
                </div>
              </li>
            )
          })}
        </ol>
      </CardContent>
    </Card>
  )
}

export default function AdminDashboardPage() {
  const loading = useFakeLoading()
  const { user } = useCurrentUser()
  const enquiries = useDemoStore((s) => s.enquiries)
  const products = useDemoStore((s) => s.products)
  const blogs = useDemoStore((s) => s.blogs)

  const newCount = enquiries.filter((e) => e.status === 'new').length
  const unassignedNew = enquiries.filter((e) => e.status === 'new' && !e.assigneeId).length
  const followUps = enquiries.filter((e) => OPEN_STATUSES.includes(e.status) && e.followUpAt)
  const overdue = enquiries.filter(followUpIsOverdue).length
  const published = products.filter((p) => p.status === 'published').length
  const featured = products.filter((p) => p.status === 'published' && p.featured).length
  const posts = blogs.filter((b) => b.status === 'published').length
  const drafts = blogs.length - posts

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            {greeting}, {user.name.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {newCount > 0 ? `${newCount} new enquiries are waiting for a reply.` : 'The inbox is clear. Nice work.'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" asChild>
            <Link to="/" target="_blank">
              View website <ArrowUpRight />
            </Link>
          </Button>
          <Button asChild>
            <Link to="/admin/products/new">
              <Plus /> New product
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? (
          <CardsSkeleton count={4} className="h-[132px]" />
        ) : (
          <>
            <Kpi label="New enquiries" value={newCount} icon={Inbox} to="/admin/enquiries?status=new" hint={`${unassignedNew} unassigned`} />
            <Kpi
              label="Open follow-ups"
              value={followUps.length}
              icon={CalendarClock}
              to="/admin/enquiries"
              alert={overdue > 0}
              hint={
                overdue > 0 ? (
                  <>
                    <AlarmClock className="size-3.5" /> {overdue} overdue
                  </>
                ) : (
                  'None overdue'
                )
              }
            />
            <Kpi label="Published products" value={published} icon={Boxes} to="/admin/products" hint={`${featured} featured on the home page`} />
            <Kpi label="Blog posts" value={posts} icon={Newspaper} to="/admin/blogs" hint={`${drafts} draft${drafts === 1 ? '' : 's'} in progress`} />
          </>
        )}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {loading ? (
          <>
            <Skeleton className="h-[340px] rounded-xl lg:col-span-2" />
            <Skeleton className="h-[340px] rounded-xl" />
            <Skeleton className="h-[420px] rounded-xl lg:col-span-2" />
            <Skeleton className="h-[420px] rounded-xl" />
          </>
        ) : (
          <>
            <EnquiriesChart />
            <StatusBreakdown />
            <RecentEnquiries />
            <ActivityFeed />
          </>
        )}
      </div>
    </>
  )
}
