import { useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation, useNavigate } from 'react-router'
import { ChevronRight, ExternalLink, LogOut, Menu, Moon, RotateCcw, Sun } from 'lucide-react'
import { toast } from 'sonner'
import { LogoMark } from '@/components/Logo'
import { ScrollToTop } from '@/components/ScrollToTop'
import { Button } from '@/components/ui/button'
import { UserAvatar } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { ConfirmDialog } from './components/ConfirmDialog'
import { useCurrentUser } from './components/hooks'
import { NAV_GROUPS, SECTION_LABELS } from './nav'

function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const newCount = useDemoStore((s) => s.enquiries.filter((e) => e.status === 'new').length)
  return (
    <nav aria-label="Admin" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-1.5 px-2.5 text-[10.5px] font-medium tracking-[0.08em] text-sidebar-muted uppercase">{group.label}</p>
          <ul className="space-y-0.5">
            {group.items.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/admin'}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    cn(
                      'group relative flex items-center gap-2.5 rounded-lg px-2.5 py-[7px] text-[13.5px] text-sidebar-foreground/85 transition outline-none hover:bg-sidebar-accent hover:text-white focus-visible:ring-2 focus-visible:ring-primary/60',
                      isActive && 'bg-primary/12 font-medium text-primary hover:bg-primary/15 hover:text-primary',
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {isActive && <span className="absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-r bg-primary shadow-[0_0_10px] shadow-primary" />}
                      <item.icon className={cn('size-4', isActive ? 'text-primary' : 'text-sidebar-muted group-hover:text-white')} />
                      <span className="flex-1">{item.label}</span>
                      {item.label === 'Enquiries' && newCount > 0 && (
                        <span className="rounded-full bg-primary px-1.5 py-px font-mono text-[10.5px] font-semibold text-primary-foreground tabular-nums">
                          {newCount}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}

function SidebarShell({ onNavigate }: { onNavigate?: () => void }) {
  const siteName = useDemoStore((s) => s.settings.siteName)
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <Link to="/admin" onClick={onNavigate} className="flex h-14 items-center gap-2.5 border-b border-sidebar-border px-5">
        <LogoMark className="size-10" />
        <div className="leading-tight">
          <p className="text-[14px] font-semibold text-white">{siteName}</p>
          <p className="text-[11px] text-sidebar-muted">Admin console</p>
        </div>
      </Link>
      <SidebarNav onNavigate={onNavigate} />
      <div className="border-t border-sidebar-border p-3">
        <Link
          to="/"
          target="_blank"
          className="flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] text-sidebar-foreground/80 transition hover:bg-sidebar-accent hover:text-white"
        >
          View website <ExternalLink className="size-3.5" />
        </Link>
      </div>
    </div>
  )
}

/** Breadcrumb trail from the URL; detail pages can label the last crumb via document title-free lookup. */
function Breadcrumbs() {
  const { pathname } = useLocation()
  const products = useDemoStore((s) => s.products)
  const blogs = useDemoStore((s) => s.blogs)
  const enquiries = useDemoStore((s) => s.enquiries)
  const projects = useDemoStore((s) => s.projects)
  const parts = pathname.replace(/^\/admin\/?/, '').split('/').filter(Boolean)

  const labelFor = (section: string, id: string) => {
    if (id === 'new') return 'New'
    if (section === 'products') return products.find((p) => p.id === id)?.name
    if (section === 'blogs') return blogs.find((b) => b.id === id)?.title
    if (section === 'enquiries') return enquiries.find((e) => e.id === id)?.number
    if (section === 'projects') return projects.find((p) => p.id === id)?.title
    return id
  }

  const crumbs = [{ label: 'Admin', to: '/admin' }]
  if (parts[0]) crumbs.push({ label: SECTION_LABELS[parts[0]] ?? parts[0], to: `/admin/${parts[0]}` })
  if (parts[1]) crumbs.push({ label: labelFor(parts[0], parts[1]) ?? 'Not found', to: pathname })
  if (!parts[0]) crumbs.push({ label: 'Dashboard', to: '/admin' })

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="flex min-w-0 items-center gap-1 text-[13px] text-muted-foreground">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1
          return (
            <li key={c.to + i} className={cn('flex min-w-0 items-center gap-1', i === 0 && 'hidden sm:flex')}>
              {i > 0 && <ChevronRight className={cn('size-3.5 shrink-0 opacity-60', i === 1 && 'hidden sm:block')} />}
              {last ? (
                <span aria-current="page" className="truncate font-medium text-foreground">
                  {c.label}
                </span>
              ) : (
                <Link to={c.to} className="truncate hover:text-foreground">
                  {c.label}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

function UserMenu() {
  const { user, role } = useCurrentUser()
  const theme = useDemoStore((s) => s.adminTheme)
  const setTheme = useDemoStore((s) => s.setAdminTheme)
  const resetDemo = useDemoStore((s) => s.resetDemo)
  const signOut = useDemoStore((s) => s.signOut)
  const navigate = useNavigate()
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            className="flex cursor-pointer items-center gap-2.5 rounded-lg p-1 pr-2 transition outline-none hover:bg-muted focus-visible:ring-[3px] focus-visible:ring-ring/50"
            aria-label="Account menu"
          >
            <UserAvatar name={user.name} color={user.avatarColor} />
            <span className="hidden text-left leading-tight md:block">
              <span className="block text-[13px] font-medium">{user.name}</span>
              <span className="block text-[11.5px] text-muted-foreground">{role?.name}</span>
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60">
          <DropdownMenuLabel className="font-normal">
            <p className="text-sm font-medium text-foreground">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
            <p className="mt-1.5 inline-flex rounded-full bg-primary/15 px-2 py-0.5 text-[11px] font-medium text-amber-strong">{role?.name}</p>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Sun /> : <Moon />}
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setConfirmReset(true)}>
            <RotateCcw /> Reset demo data
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => {
              signOut()
              navigate('/admin/login')
            }}
          >
            <LogOut /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={confirmReset}
        onOpenChange={setConfirmReset}
        title="Reset demo data?"
        description="All products, enquiries, posts and settings go back to the original sample data. Anything you changed during this demo will be lost."
        confirmLabel="Reset data"
        onConfirm={() => {
          resetDemo()
          toast.success('Demo data reset', { description: 'Everything is back to the original sample content.' })
          navigate('/admin')
        }}
      />
    </>
  )
}

export default function AdminLayout() {
  const signedIn = useDemoStore((s) => !!s.sessionUserId)
  const theme = useDemoStore((s) => s.adminTheme)
  const [mobileOpen, setMobileOpen] = useState(false)

  // Dark mode applies to the admin only; the public site always renders light.
  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
    return () => {
      root.classList.remove('dark')
      root.style.colorScheme = ''
    }
  }, [theme])

  useEffect(() => {
    document.title = 'Admin | Lumens LED'
  }, [])

  if (!signedIn) return <Navigate to="/admin/login" replace />

  return (
    <div className="min-h-dvh bg-background">
      <ScrollToTop />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 lg:block">
        <SidebarShell />
      </aside>
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-64 border-0 p-0" hideClose>
          <SheetTitle className="sr-only">Admin navigation</SheetTitle>
          <SidebarShell onNavigate={() => setMobileOpen(false)} />
        </SheetContent>
      </Sheet>
      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <Button variant="ghost" size="icon-sm" className="lg:hidden" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
            <Menu />
          </Button>
          <div className="min-w-0 flex-1">
            <Breadcrumbs />
          </div>
          <UserMenu />
        </header>
        <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
