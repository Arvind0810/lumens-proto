import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router'
import { ArrowRight, Mail, Menu, Phone, X } from 'lucide-react'
import { Logo } from '@/components/Logo'
import { SampleBadge } from '@/components/SampleBadge'
import { ScrollToTop } from '@/components/ScrollToTop'
import { SocialIcon, type SocialName } from '@/components/SocialIcons'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { useDemoStore } from '@/store/demo-store'
import { Container } from './components/Section'
import { useCategoryMaps } from './components/hooks'

const NAV = [
  { label: 'Products', to: '/products' },
  { label: 'Projects', to: '/projects' },
  { label: 'Clients', to: '/clients' },
  { label: 'Facilities', to: '/facilities' },
  { label: 'About', to: '/about' },
  { label: 'Insights', to: '/blogs' },
  { label: 'Contact', to: '/contact' },
]

/** Pages that open with a dark hero, where the header starts transparent. */
const DARK_HERO = /^\/($|products\/?$|projects|clients|facilities|about|blogs\/?$|contact)/

const SCROLL_SOLID_PX = 24

function useScrolled() {
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > SCROLL_SOLID_PX)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return scrolled
}

function SiteHeader() {
  const { pathname } = useLocation()
  const scrolled = useScrolled()
  const [open, setOpen] = useState(false)
  const overHero = DARK_HERO.test(pathname) && !scrolled

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-40 transition-all duration-300',
        overHero ? 'bg-transparent' : 'border-b border-black/5 bg-background/85 shadow-[0_1px_20px_-12px_rgba(0,0,0,0.25)] backdrop-blur-lg',
      )}
    >
      <Container className="flex h-16 items-center gap-6 lg:h-[72px]">
        <Link to="/" aria-label="Lumens LED home" className="shrink-0">
          <Logo tone={overHero ? 'light' : 'dark'} />
        </Link>
        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((n) => (
              <li key={n.to}>
                <NavLink
                  to={n.to}
                  className={({ isActive }) =>
                    cn(
                      'relative rounded-md px-3 py-2 text-[14px] font-medium transition',
                      overHero ? 'text-paper/80 hover:text-paper' : 'text-ink/70 hover:text-ink',
                      isActive && (overHero ? 'text-paper' : 'text-ink'),
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      {n.label}
                      {isActive && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-primary shadow-[0_0_8px] shadow-primary" />}
                    </>
                  )}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-2 lg:ml-2">
          <Button asChild size="sm" className="hidden h-9 px-4 sm:inline-flex">
            <Link to="/contact">
              Get a quote <ArrowRight />
            </Link>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className={cn('lg:hidden', overHero && 'text-paper hover:bg-white/10 hover:text-paper')}
            onClick={() => setOpen(true)}
            aria-label="Open menu"
          >
            <Menu className="size-5" />
          </Button>
        </div>
      </Container>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right" hideClose className="border-0 bg-ink p-0 text-paper">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <div className="flex h-16 items-center justify-between px-5">
            <Logo tone="light" />
            <SheetClose className="rounded-md p-2 text-paper/80 hover:bg-white/10" aria-label="Close menu">
              <X className="size-5" />
            </SheetClose>
          </div>
          <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-4">
            <ul className="space-y-1">
              {NAV.map((n) => (
                <li key={n.to}>
                  <NavLink
                    to={n.to}
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      cn('flex items-center justify-between rounded-lg px-3 py-3 text-lg font-medium transition hover:bg-white/5', isActive ? 'text-primary' : 'text-paper/85')
                    }
                  >
                    {n.label}
                    <ArrowRight className="size-4 opacity-40" />
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="border-t border-white/10 p-5">
            <Button asChild size="lg" className="w-full">
              <Link to="/contact" onClick={() => setOpen(false)}>
                Get a quote <ArrowRight />
              </Link>
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  )
}

const SOCIALS: { key: keyof ReturnType<typeof useDemoStore.getState>['settings']['social']; icon: SocialName; label: string }[] = [
  { key: 'linkedin', icon: 'linkedin', label: 'LinkedIn' },
  { key: 'youtube', icon: 'youtube', label: 'YouTube' },
  { key: 'instagram', icon: 'instagram', label: 'Instagram' },
  { key: 'x', icon: 'x', label: 'X' },
]

function SiteFooter() {
  const settings = useDemoStore((s) => s.settings)
  const { parents } = useCategoryMaps()
  const hq = settings.addresses[0]

  return (
    <footer className="relative overflow-hidden bg-ink text-paper">
      <div className="pointer-events-none absolute -top-32 left-1/4 h-72 w-[600px] glow-amber opacity-25" />
      <Container className="relative py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.3fr]">
          <div>
            <Logo tone="light" name={settings.logoText} />
            <p className="mt-4 max-w-xs text-[14px] leading-relaxed text-paper/60">
              LED lighting for offices, factories, warehouses, streets and retail, designed and manufactured in India since 2008.
            </p>
            <ul className="mt-6 flex gap-2">
              {SOCIALS.map((s) => (
                <li key={s.key}>
                  <a
                    href={settings.social[s.key]}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.label}
                    className="flex size-9 items-center justify-center rounded-full border border-white/10 text-paper/70 transition hover:border-primary hover:text-primary"
                  >
                    <SocialIcon name={s.icon} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <FooterCol title="Products">
            {parents.map((c) => (
              <FooterLink key={c.id} to={`/products?category=${c.slug}`}>
                {c.name}
              </FooterLink>
            ))}
          </FooterCol>
          <FooterCol title="Company">
            <FooterLink to="/about">About us</FooterLink>
            <FooterLink to="/projects">Projects</FooterLink>
            <FooterLink to="/clients">Clients</FooterLink>
            <FooterLink to="/facilities">Facilities</FooterLink>
            <FooterLink to="/blogs">Insights</FooterLink>
            <FooterLink to="/contact">Contact</FooterLink>
          </FooterCol>
          <div>
            <h3 className="text-[12px] font-medium tracking-[0.14em] text-paper/45 uppercase">Get in touch</h3>
            <div className="mt-4 space-y-3 text-[14px] text-paper/75">
              {hq && (
                <p className="leading-relaxed">
                  <span className="mb-1 flex items-center gap-2 font-medium text-paper">
                    {hq.label} <SampleBadge />
                  </span>
                  {hq.lines}
                  <br />
                  {hq.city}
                </p>
              )}
              <a href={`tel:${settings.phone.replace(/\s/g, '')}`} className="flex items-center gap-2 hover:text-primary">
                <Phone className="size-4 text-primary" /> {settings.phone}
              </a>
              <a href={`mailto:${settings.salesEmail}`} className="flex items-center gap-2 hover:text-primary">
                <Mail className="size-4 text-primary" /> {settings.salesEmail}
              </a>
            </div>
          </div>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-[12.5px] text-paper/45 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {settings.siteName}. All rights reserved. BIS-registered LED luminaires.
          </p>
          <div className="flex items-center gap-4">
            <span>Prototype for client review</span>
            <Link to="/admin" className="text-paper/60 underline-offset-4 hover:text-primary hover:underline">
              Admin
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  )
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-[12px] font-medium tracking-[0.14em] text-paper/45 uppercase">{title}</h3>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  )
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="text-[14px] text-paper/70 transition hover:text-primary">
        {children}
      </Link>
    </li>
  )
}

export default function SiteLayout() {
  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip bg-background">
      <ScrollToTop />
      <a href="#main" className="sr-only z-50 rounded bg-primary px-3 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}
